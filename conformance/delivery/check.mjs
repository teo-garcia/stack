import assert from "node:assert/strict";
import { access, constants, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  EXPO,
  FRONTENDS,
  backendDir,
  frontendDir,
  selection,
} from "../../scripts/checkout.mjs";

const immutableActionPattern = /uses:\s+[^\s@]+@[0-9a-f]{40}(?:\s+#\s+\S+)?$/gm;
const externalActionPattern = /uses:\s+([^\s@]+)@([^\s#]+)/gm;

export const assertImmutableActions = (source, name) => {
  const actions = [...source.matchAll(externalActionPattern)];
  assert.ok(actions.length > 0, `${name} must use at least one action`);

  for (const [, action, reference] of actions) {
    assert.match(
      reference,
      /^[0-9a-f]{40}$/,
      `${name}: ${action} must use a full commit SHA`,
    );
  }

  assert.equal(
    [...source.matchAll(immutableActionPattern)].length,
    actions.length,
    `${name} action pins must retain a human-readable version comment`,
  );
};

export const assertReusableOnly = (source, name) => {
  assert.match(
    source,
    /^on:\n\s{2}workflow_call:/m,
    `${name} must expose workflow_call`,
  );
  assert.doesNotMatch(
    source,
    /^\s{2}(push|pull_request|schedule|workflow_dispatch):/m,
  );
  assert.doesNotMatch(source, /secrets:\s+inherit/);
};

export const assertReadOnlyContainerWorkflow = (source) => {
  assertReusableOnly(source, "container workflow");
  assertImmutableActions(source, "container workflow");
  assert.match(source, /permissions:\n\s{2}contents:\s+read/);
  assert.match(source, /run:\s+test -x \.github\/scripts\/container-smoke\.sh/);
  assert.match(source, /push:\s+false/);
  assert.match(source, /load:\s+true/);
  const scan = source.split(/uses: aquasecurity\/trivy-action@/)[1]?.split(/\n      - /)[0] ?? "";
  assert.match(scan, /scan-type: image$/m);
  assert.match(scan, /image-ref: \$\{\{ env\.LOCAL_IMAGE \}\}$/m);
  assert.match(scan, /scanners: vuln$/m);
  assert.match(scan, /severity: HIGH,CRITICAL$/m);
  assert.match(scan, /exit-code: "1"$/m);
  assert.doesNotMatch(source, /continue-on-error:/);
  assert.doesNotMatch(source, /(packages|attestations|id-token):\s+write/);
  assert.doesNotMatch(source, /push:\s+true/);
};

export const assertSecurityWorkflow = (source) => {
  assertReusableOnly(source, "security workflow");
  assertImmutableActions(source, "security workflow");
  assert.match(source, /security-events:\s+write/);
  assert.match(source, /severity:\s+HIGH,CRITICAL/g);
  assert.equal(
    [...source.matchAll(/limit-severities-for-sarif:\s+true/g)].length,
    2,
    "security workflow must enforce severity filtering for both SARIF scans",
  );
  assert.match(source, /fail-on-severity:\s+high/);
  const findingPolicy = source.match(
    /^      fail-on-findings:\n((?: {8}.*\n)+)/m,
  )?.[1];
  assert.ok(
    findingPolicy,
    "security workflow must declare its findings policy",
  );
  assert.match(findingPolicy, /^        default: true$/m);
  assert.doesNotMatch(source, /(packages|attestations|id-token):\s+write/);
};

export const assertSecurityConsumer = (source, name, auditJob) => {
  assert.match(
    source,
    /^  push:\n    branches: \[main\]/m,
    `${name} must scan main`,
  );
  assert.match(
    source,
    /^  pull_request:\n    branches: \[main\]/m,
    `${name} must scan every PR`,
  );
  assert.doesNotMatch(
    source,
    /^    paths(?:-ignore)?:/m,
    `${name} required checks cannot use path filters`,
  );
  assert.match(
    source,
    /fail-on-findings: true/,
    `${name} must enforce shared findings`,
  );
  assert.doesNotMatch(
    source,
    /continue-on-error: true/,
    `${name} cannot ignore failed scans`,
  );

  const gate = source.match(
    /^  security:\n([\s\S]*?)(?=^  \S|$(?![\s\S]))/m,
  )?.[1];
  assert.ok(gate, `${name} must expose a stable security gate`);
  assert.match(gate, /name: Security\n/);
  assert.match(
    gate,
    /if: always\(\)/,
    `${name} must report failures and cancellations`,
  );
  assert.match(gate, /needs: \[shared-security(?:, [\w-]+)?\]/);
  assert.match(
    gate,
    /SHARED_SECURITY_RESULT: \$\{\{ needs\.shared-security\.result \}\}/,
  );
  assert.match(gate, /test "\$SHARED_SECURITY_RESULT" = success/);
  if (auditJob) {
    assert.match(gate, new RegExp(`needs: \\[shared-security, ${auditJob}\\]`));
    assert.ok(
      gate.includes("AUDIT_RESULT: ${{ needs." + auditJob + ".result }}"),
    );
    assert.match(gate, /test "\$AUDIT_RESULT" = success/);
  }
};

export const assertReleaseWorkflow = (source) => {
  assertReusableOnly(source, "release workflow");
  assertImmutableActions(source, "release workflow");
  assert.match(source, /if:\s+startsWith\(github\.ref, 'refs\/tags\/v'\)/);
  assert.match(source, /contents:\s+read/);
  assert.match(source, /packages:\s+write/);
  assert.match(source, /id-token:\s+write/);
  assert.match(source, /attestations:\s+write/);
  assert.match(source, /push:\s+true/);
  assert.match(source, /provenance:\s+mode=max/);
  assert.match(source, /sbom:\s+true/);
  assert.match(source, /uses:\s+actions\/attest@[0-9a-f]{40}/);
  assert.doesNotMatch(source, /pull_request:/);
};

const sharedWorkflowReference = (source, workflow, name) => {
  const match = source.match(
    new RegExp(
      `^    uses: +teo-garcia/stack/\\.github/workflows/${workflow.replace(".", "\\.")}@([0-9a-f]{40}) +# +\\S+`,
      "m",
    ),
  );
  assert.ok(match, `${name} must pin ${workflow} to a full commit SHA`);
  return match[1];
};

export const assertPilotConsumer = ({
  dockerSource,
  securitySource,
  releaseSource,
  name,
  requiredDockerInput,
  requiredLocalAudit,
}) => {
  const containerPin = sharedWorkflowReference(
    dockerSource,
    "reusable-container-verification.yml",
    `${name} Docker workflow`,
  );
  const securityPin = sharedWorkflowReference(
    securitySource,
    "reusable-security.yml",
    `${name} security workflow`,
  );
  const pins = [securityPin];

  if (releaseSource) {
    pins.push(
      sharedWorkflowReference(
        releaseSource,
        "reusable-container-verification.yml",
        `${name} release verification job`,
      ),
      sharedWorkflowReference(
        releaseSource,
        "reusable-container-release.yml",
        `${name} release publication job`,
      ),
    );
  }

  for (const pin of pins) {
    assert.equal(
      containerPin,
      pin,
      `${name} delivery workflows must use the same shared revision`,
    );
  }
  assert.match(dockerSource, /permissions:\n\s{2}contents:\s+read/);
  assert.doesNotMatch(dockerSource, /^\s{4}(runs-on|steps):/m);
  assert.equal(
    [...dockerSource.matchAll(/^\s{4}uses:/gm)].length,
    1,
    `${name} Docker workflow must remain a thin reusable-workflow caller`,
  );
  assert.doesNotMatch(
    dockerSource,
    /(packages|attestations|id-token):\s+write/,
  );
  assert.match(securitySource, /security-events:\s+write/);
  assert.doesNotMatch(
    securitySource,
    /(packages|attestations|id-token):\s+write/,
  );
  if (releaseSource) {
    assert.match(releaseSource, /^on:\n\s{2}push:\n\s{4}tags:\s+\["v\*"\]/m);
    assert.doesNotMatch(
      releaseSource,
      /^\s{2}(pull_request|schedule|workflow_dispatch):/m,
    );
    assert.doesNotMatch(releaseSource, /^\s{4}branches:/m);
    assert.match(releaseSource, /publish:\n(?:.|\n)*?needs:\s+verify/);
    for (const permission of ["packages", "id-token", "attestations"]) {
      assert.equal(
        [...releaseSource.matchAll(new RegExp(`${permission}:\\s+write`, "g"))]
          .length,
        1,
        `${name} release workflow must grant ${permission}: write once`,
      );
    }
  }

  if (requiredDockerInput) {
    assert.match(dockerSource, requiredDockerInput);
    if (releaseSource) {
      assert.equal(
        (releaseSource.match(new RegExp(requiredDockerInput.source, "g")) ?? [])
          .length,
        2,
        `${name} release verification and publication must retain the Docker target`,
      );
    }
  }
  if (requiredLocalAudit) {
    assert.match(securitySource, requiredLocalAudit);
  }
};

// The catalog currently has no approved scanner exceptions.
export const assertNoScannerIgnores = ({
  repo,
  security = "",
  workspace = "",
  trivyignore = "",
}) => {
  assert.doesNotMatch(security, /^\s*allow-ghsas:/m, `${repo} cannot skip dependency reviews with allow-ghsas`);
  assert.doesNotMatch(workspace, /^\s*ignoreGhsas:/m, `${repo} cannot skip pnpm advisories with ignoreGhsas`);
  for (const line of trivyignore.split("\n")) {
    const entry = line.trim();
    assert.ok(!entry || entry.startsWith("#"), `${repo} cannot suppress Trivy findings: ${entry}`);
  }
};

const root = fileURLToPath(new URL("../..", import.meta.url));

export const checkSharedWorkflows = async () => {
  const workflow = (name) => readFile(`${root}/.github/workflows/${name}.yml`, "utf8");
  assertReadOnlyContainerWorkflow(await workflow("reusable-container-verification"));
  assertSecurityWorkflow(await workflow("reusable-security"));
  assertReleaseWorkflow(await workflow("reusable-container-release"));
};

export const assertApplicationInventory = (applications) => {
  const expected = selection(["--all"]);
  assert.deepEqual(
    applications.map(({ directory }) => directory).sort(),
    expected.sort(),
    "Delivery consumers must match the starter catalog",
  );
};

const nodeAudit = {
  auditJob: "npm-audit",
  requiredLocalAudit: /pnpm audit --audit-level=high/,
};

export const consumers = [
  ...FRONTENDS.map((name) => ({
    name,
    directory: frontendDir(name),
    release: name !== "astro",
    ...nodeAudit,
  })),
  { name: "expo", directory: EXPO, release: false, ...nodeAudit },
  { name: "nest", directory: backendDir("nest"), release: true, ...nodeAudit },
  ...["fastapi", "django"].map((name) => ({
    name,
    directory: backendDir(name),
    release: true,
    auditJob: "pip-audit",
    requiredLocalAudit: /pip-audit/,
  })),
  { name: "spring", directory: backendDir("spring"), release: true },
  {
    name: "gin",
    directory: backendDir("gin"),
    release: true,
    auditJob: "govulncheck",
    requiredDockerInput: /target:\s+production/,
    requiredLocalAudit: /govulncheck \.\/\.\.\./,
  },
];

const checkConsumer = async (consumer, consumerRoot) => {
  const optional = (file) =>
    readFile(`${consumerRoot}/${file}`, "utf8").catch((error) => {
      if (error.code === "ENOENT") return undefined;
      throw error;
    });
  const [dockerSource, securitySource, releaseSource] = await Promise.all([
    readFile(`${consumerRoot}/.github/workflows/docker-build.yml`, "utf8"),
    readFile(`${consumerRoot}/.github/workflows/security-scan.yml`, "utf8"),
    optional(".github/workflows/container-release.yml"),
    access(`${consumerRoot}/.github/scripts/container-smoke.sh`, constants.X_OK),
  ]);

  assert.equal(
    releaseSource !== undefined,
    consumer.release,
    `${consumer.name} release workflow must match its deployment contract`,
  );
  if (consumer.release) assert.ok(releaseSource, `${consumer.name} release workflow is empty`);

  assertPilotConsumer({ ...consumer, dockerSource, securitySource, releaseSource });
  assertSecurityConsumer(securitySource, consumer.name, consumer.auditJob);
  assertNoScannerIgnores({
    repo: consumer.directory,
    security: securitySource,
    workspace: await optional("pnpm-workspace.yaml"),
    trivyignore: await optional(".trivyignore"),
  });
};

export const checkConsumers = async (base = root) => {
  assertApplicationInventory(consumers);
  for (const consumer of consumers) {
    const directory = `${base}/${consumer.directory}`;
    await access(directory).catch((error) => {
      if (error.code !== "ENOENT") throw error;
      throw new Error(`Missing ${consumer.directory}. Run node scripts/checkout.mjs --all before checking delivery.`);
    });
    await checkConsumer(consumer, directory);
  }
};

if (import.meta.main ?? (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))) {
  await checkSharedWorkflows();
  await checkConsumers();
}
