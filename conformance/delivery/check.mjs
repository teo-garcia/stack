import assert from "node:assert/strict";
import { access, constants, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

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
      `uses:\\s+teo-garcia/templates/\\.github/workflows/${workflow}@([0-9a-f]{40})\\s+#\\s+\\S+`,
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

// Accepted risks live in GOVERNANCE.md rows such as
// | `repo` / `pkg` | Accept GHSA-... through `YYYY-MM-DD`. | ... |
// (conformance/governance/check.mjs fails those rows once they expire).
export const acceptedRisks = (governance, repo) => {
  const rows = governance
    .split("\n")
    .filter((line) => line.startsWith(`| \`${repo}\``) && line.includes("GHSA-"));
  const ghsas = new Set(rows.flatMap((row) => row.match(/GHSA(?:-[a-z0-9]{4}){3}/g)));
  const deadlines = rows.flatMap((row) => row.match(/through `(\d{4}-\d{2}-\d{2})`/)?.[1] ?? []);
  return { ghsas, latestDeadline: deadlines.sort().at(-1) };
};

// Every advisory a repository tells a scanner to ignore must be an accepted
// risk for that repository, and every Trivy ignore must expire no later than
// the accepted risk, so an exception can never outlive its governance row.
export const assertIgnoresAccepted = ({ repo, governance, security = "", workspace = "", trivyignore = "" }) => {
  const { ghsas, latestDeadline } = acceptedRisks(governance, repo);
  const allowed = security.match(/allow-ghsas:\s*(.+)/)?.[1] ?? "";
  const ignoreBlock = workspace.match(/^\s*ignoreGhsas:\n((?:\s+- .+\n?)+)/m)?.[1] ?? "";
  const ignored = [...`${allowed}\n${ignoreBlock}`.matchAll(/GHSA(?:-[a-z0-9]{4}){3}/g)].map(([id]) => id);

  for (const id of ignored) {
    assert.ok(ghsas.has(id), `${repo} ignores ${id} without a GOVERNANCE.md accepted risk`);
  }

  const trivyEntries = trivyignore
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  for (const entry of trivyEntries) {
    const expiry = entry.match(/\bexp:(\d{4}-\d{2}-\d{2})\b/)?.[1];
    assert.ok(expiry, `${repo} .trivyignore entry must expire: ${entry}`);
    assert.ok(latestDeadline, `${repo} has a .trivyignore without a GOVERNANCE.md accepted risk`);
    assert.ok(expiry <= latestDeadline, `${repo} .trivyignore entry outlives its accepted risk: ${entry}`);
  }
};

const root = fileURLToPath(new URL("../..", import.meta.url));
const governanceSource = await readFile(`${root}/GOVERNANCE.md`, "utf8");
const containerSource = await readFile(
  `${root}/.github/workflows/reusable-container-verification.yml`,
  "utf8",
);
const securitySource = await readFile(
  `${root}/.github/workflows/reusable-security.yml`,
  "utf8",
);
const releaseSource = await readFile(
  `${root}/.github/workflows/reusable-container-release.yml`,
  "utf8",
);

assertReadOnlyContainerWorkflow(containerSource);
assertSecurityWorkflow(securitySource);
assertReleaseWorkflow(releaseSource);

export const assertApplicationInventory = (governance, applications) => {
  const active = governance
    .split(/^### /m)
    .find((section) => /^Active repositories\s*$/m.test(section));
  assert.ok(active, "Missing Active repositories in GOVERNANCE.md");
  const rows = active.split("\n").map((line) => line.split("|"));
  const expected = [];
  for (const lane of ["Web", "Mobile", "Backend monolith"]) {
    const row = rows.find((cells) => cells[1]?.trim() === lane);
    assert.ok(row?.[2], `Missing Active ${lane} lane in GOVERNANCE.md`);
    for (const entry of row[2].split(",")) {
      assert.match(
        entry.trim(),
        /^`[a-z0-9-]+`$/,
        `Invalid ${lane} repository: ${entry}`,
      );
      expected.push(entry.trim().slice(1, -1));
    }
  }
  assert.deepEqual(
    applications.map(({ directory }) => directory).sort(),
    expected.sort(),
    "Delivery consumers must match Active applications in GOVERNANCE.md",
  );
};

const consumers = [
  {
    directory: "nest-template-monolith",
    name: "Nest",
    release: true,
    requiredLocalAudit: /pnpm audit --audit-level=high/,
  },
  {
    directory: "adonis-template-monolith",
    name: "Adonis",
    release: true,
    requiredLocalAudit: /pnpm audit --audit-level=high/,
  },
  {
    directory: "fastapi-template-monolith",
    name: "FastAPI",
    release: true,
    requiredLocalAudit: /pip-audit/,
  },
  {
    directory: "django-template-monolith",
    name: "Django",
    release: true,
    requiredLocalAudit: /pip-audit/,
  },
  {
    directory: "spring-template-monolith",
    name: "Spring",
    release: true,
  },
  {
    directory: "gin-template-monolith",
    name: "Gin",
    release: true,
    requiredDockerInput: /target:\s+production/,
    requiredLocalAudit: /govulncheck \.\/\.\.\./,
  },
  ...[
    ["next-template-fullstack", "Next"],
    ["react-router-template-fullstack", "React Router"],
    ["tanstack-template-fullstack", "TanStack"],
    ["angular-template-fullstack", "Angular"],
  ].map(([directory, name]) => ({
    directory,
    name,
    release: true,
    requiredLocalAudit: /pnpm audit --audit-level=high/,
  })),
  ...[
    ["astro-template-fullstack", "Astro"],
    ["expo-template-mobile", "Expo web"],
  ].map(([directory, name]) => ({
    directory,
    name,
    release: false,
    requiredLocalAudit: /pnpm audit --audit-level=high/,
  })),
];

assertApplicationInventory(governanceSource, consumers);

for (const consumer of consumers) {
  const consumerRoot = `${root}/${consumer.directory}`;
  const [dockerSource, pilotSecuritySource, pilotReleaseSource] =
    await Promise.all([
      readFile(`${consumerRoot}/.github/workflows/docker-build.yml`, "utf8"),
      readFile(`${consumerRoot}/.github/workflows/security-scan.yml`, "utf8"),
      readFile(
        `${consumerRoot}/.github/workflows/container-release.yml`,
        "utf8",
      ).catch((error) => {
        if (error.code === "ENOENT") return undefined;
        throw error;
      }),
      access(
        `${consumerRoot}/.github/scripts/container-smoke.sh`,
        constants.X_OK,
      ),
    ]);

  assert.equal(
    Boolean(pilotReleaseSource),
    consumer.release,
    `${consumer.name} release workflow must match its deployment contract`,
  );

  assertPilotConsumer({
    ...consumer,
    dockerSource,
    securitySource: pilotSecuritySource,
    releaseSource: pilotReleaseSource,
  });
  const auditJob =
    consumer.directory === "gin-template-monolith"
      ? "govulncheck"
      : ["fastapi-template-monolith", "django-template-monolith"].includes(
            consumer.directory,
          )
        ? "pip-audit"
        : consumer.directory === "spring-template-monolith"
          ? undefined
          : "npm-audit";
  assertSecurityConsumer(pilotSecuritySource, consumer.name, auditJob);

  const optional = (file) =>
    readFile(`${consumerRoot}/${file}`, "utf8").catch((error) => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
  assertIgnoresAccepted({
    repo: consumer.directory,
    governance: governanceSource,
    security: pilotSecuritySource,
    workspace: await optional("pnpm-workspace.yaml"),
    trivyignore: await optional(".trivyignore"),
  });
}

console.log(
  "Reusable delivery workflow and application consumer contracts valid",
);
