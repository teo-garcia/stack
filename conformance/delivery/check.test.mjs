import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  assertNoScannerIgnores,
  checkConsumers,
  checkSharedWorkflows,
  consumers,
  assertApplicationInventory,
  assertImmutableActions,
  assertPilotConsumer,
  assertReadOnlyContainerWorkflow,
  assertReleaseWorkflow,
  assertReusableOnly,
  assertSecurityConsumer,
  assertSecurityWorkflow,
} from "./check.mjs";

test("catalog workflows pass without cloning starters", checkSharedWorkflows);

test("delivery covers each starter exactly once", () => {
  assertApplicationInventory(consumers);
  for (const invalid of [consumers.slice(0, -1), [...consumers, consumers[0]]]) {
    assert.throws(
      () => assertApplicationInventory(invalid),
      /Delivery consumers must match/,
    );
  }
});

test("the full consumer check fails if a starter is missing", async () => {
  await assert.rejects(
    checkConsumers(import.meta.dirname),
    /node scripts\/checkout.mjs --all/,
  );
});

test("rejects advisory-only defaults even when ignore-unfixed defaults true", () => {
  const source = readFileSync(
    new URL("../../.github/workflows/reusable-security.yml", import.meta.url),
    "utf8",
  );
  assert.doesNotThrow(() => assertSecurityWorkflow(source));
  assert.throws(() =>
    assertSecurityWorkflow(source.replace("default: true", "default: false")),
  );
});

const securityFixture = `on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
jobs:
  shared-security:
    with:
      fail-on-findings: true
  security:
    name: Security
    if: always()
    needs: [shared-security, npm-audit]
    steps:
      - env:
          SHARED_SECURITY_RESULT: \${{ needs.shared-security.result }}
          AUDIT_RESULT: \${{ needs.npm-audit.result }}
        run: |
          test "$SHARED_SECURITY_RESULT" = success
          test "$AUDIT_RESULT" = success
`;

test("requires scans on every PR and propagates both scanner failures", () => {
  assert.doesNotThrow(() =>
    assertSecurityConsumer(securityFixture, "fixture", "npm-audit"),
  );
  for (const source of [
    securityFixture.replace(
      "fail-on-findings: true",
      "fail-on-findings: false",
    ),
    securityFixture.replace(
      "  pull_request:\n",
      "  pull_request:\n    paths: [package.json]\n",
    ),
    securityFixture.replace("if: always()", "if: success()"),
    securityFixture.replace(
      "needs: [shared-security, npm-audit]",
      "needs: [shared-security]",
    ),
    securityFixture.replace('test "$AUDIT_RESULT" = success', "echo skipped"),
    securityFixture.replace(
      'test "$SHARED_SECURITY_RESULT" = success',
      "echo skipped",
    ),
  ]) {
    assert.throws(() => assertSecurityConsumer(source, "fixture", "npm-audit"));
  }
});

const containerFixture = `on:
  workflow_call:
permissions:
  contents: read
jobs:
  verify:
    steps:
      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6
      - run: test -x .github/scripts/container-smoke.sh
      - uses: docker/build-push-action@53b7df96c91f9c12dcc8a07bcb9ccacbed38856a # v7
        with:
          load: true
          push: false
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          scan-type: image
          image-ref: \${{ env.LOCAL_IMAGE }}
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: true
          exit-code: "1"
`;

test("rejects missing, misdirected or advisory-only runtime scans", () => {
  for (const broken of [
    containerFixture.split("      - uses: aquasecurity/")[0],
    containerFixture.replace("env.LOCAL_IMAGE", "env.OTHER_IMAGE"),
    containerFixture.replace('exit-code: "1"', 'exit-code: "0"'),
    containerFixture + "        continue-on-error: true\n",
  ]) {
    assert.throws(() => assertReadOnlyContainerWorkflow(broken));
  }
});

test("accepts an immutable read-only container workflow", () => {
  assert.doesNotThrow(() => assertReadOnlyContainerWorkflow(containerFixture));
});

test("rejects a mutable action reference", () => {
  assert.throws(
    () =>
      assertImmutableActions(
        containerFixture.replace(/d234[0-9a-f]+/, "v6"),
        "fixture",
      ),
    /full commit SHA/,
  );
});

test("rejects direct event triggers", () => {
  assert.throws(
    () =>
      assertReusableOnly(
        containerFixture.replace("workflow_call:", "push:"),
        "fixture",
      ),
    /workflow_call/,
  );
});

test("rejects write-capable container verification", () => {
  assert.throws(
    () =>
      assertReadOnlyContainerWorkflow(
        containerFixture.replace(
          "contents: read",
          "contents: read\n  packages: write",
        ),
      ),
    /packages/,
  );
});

test("rejects image publication from verification", () => {
  assert.throws(
    () =>
      assertReadOnlyContainerWorkflow(
        containerFixture.replace("push: false", "push: true"),
      ),
    /push/,
  );
});

const releaseFixture = `on:
  workflow_call:
permissions:
  contents: read
  packages: write
  id-token: write
  attestations: write
jobs:
  publish:
    if: startsWith(github.ref, 'refs/tags/v')
    steps:
      - uses: docker/build-push-action@53b7df96c91f9c12dcc8a07bcb9ccacbed38856a # v7
        with:
          push: true
          provenance: mode=max
          sbom: true
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4
`;

test("accepts a tag-gated attested release workflow", () => {
  assert.doesNotThrow(() => assertReleaseWorkflow(releaseFixture));
});

test("rejects a release workflow without tag gating", () => {
  assert.throws(() =>
    assertReleaseWorkflow(
      releaseFixture.replace(
        "if: startsWith(github.ref, 'refs/tags/v')",
        "if: always()",
      ),
    ),
  );
});

test("rejects an unattested release workflow", () => {
  assert.throws(() =>
    assertReleaseWorkflow(
      releaseFixture.replace(
        "      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4\n",
        "",
      ),
    ),
  );
});

const pilotFixture = {
  name: "Example",
  dockerSource: `permissions:
  contents: read
jobs:
  verify:
    uses: teo-garcia/stack/.github/workflows/reusable-container-verification.yml@9a0eba11237b3d7b03d58c4bb58c90c8771a2cf4 # delivery-v0.1.1
`,
  securitySource: `jobs:
  shared-security:
    permissions:
      contents: read
      security-events: write
    uses: teo-garcia/stack/.github/workflows/reusable-security.yml@9a0eba11237b3d7b03d58c4bb58c90c8771a2cf4 # delivery-v0.1.1
  ecosystem-audit:
    run: audit dependencies
`,
  releaseSource: `on:
  push:
    tags: ["v*"]
permissions:
  contents: read
jobs:
  verify:
    uses: teo-garcia/stack/.github/workflows/reusable-container-verification.yml@9a0eba11237b3d7b03d58c4bb58c90c8771a2cf4 # delivery-v0.1.1
  publish:
    needs: verify
    permissions:
      contents: read
      packages: write
      id-token: write
      attestations: write
    uses: teo-garcia/stack/.github/workflows/reusable-container-release.yml@9a0eba11237b3d7b03d58c4bb58c90c8771a2cf4 # delivery-v0.1.1
`,
  requiredLocalAudit: /audit dependencies/,
};

test("accepts an immutable thin pilot consumer", () => {
  assert.doesNotThrow(() => assertPilotConsumer(pilotFixture));
});

test("rejects a stale workflow path even at the right revision", () => {
  assert.throws(() => assertPilotConsumer({
    ...pilotFixture,
    dockerSource: pilotFixture.dockerSource.replace("teo-garcia/stack/", "teo-garcia/retired-catalog/"),
  }), /must pin/);
});

test("rejects other shared workflow repositories even at a pinned revision", () => {
  assert.throws(
    () => assertPilotConsumer({
      ...pilotFixture,
      dockerSource: pilotFixture.dockerSource.replace("teo-garcia/stack", "other/stack"),
    }),
    /must pin/,
  );
});

test("accepts a verification-only application consumer", () => {
  assert.doesNotThrow(() =>
    assertPilotConsumer({ ...pilotFixture, releaseSource: undefined }),
  );
});

test("rejects a mutable pilot workflow reference", () => {
  assert.throws(
    () =>
      assertPilotConsumer({
        ...pilotFixture,
        dockerSource: pilotFixture.dockerSource.replace(/[0-9a-f]{40}/, "main"),
      }),
    /full commit SHA/,
  );
});

test("rejects a pinned workflow that does not verify the container", () => {
  assert.throws(
    () =>
      assertPilotConsumer({
        ...pilotFixture,
        dockerSource: pilotFixture.dockerSource.replace(
          "reusable-container-verification.yml",
          "reusable-security.yml",
        ),
      }),
    /Docker workflow must pin reusable-container-verification/,
  );
});

test("rejects a pilot without its local ecosystem audit", () => {
  assert.throws(() =>
    assertPilotConsumer({
      ...pilotFixture,
      securitySource: pilotFixture.securitySource.replace(
        "audit dependencies",
        "echo skipped",
      ),
    }),
  );
});

test("rejects a release caller that bypasses verification", () => {
  assert.throws(() =>
    assertPilotConsumer({
      ...pilotFixture,
      releaseSource: pilotFixture.releaseSource.replace(
        "needs: verify",
        "needs: []",
      ),
    }),
  );
});

test("rejects a release caller with a mismatched policy revision", () => {
  assert.throws(
    () =>
      assertPilotConsumer({
        ...pilotFixture,
        releaseSource: pilotFixture.releaseSource.replace(
          "9a0eba11237b3d7b03d58c4bb58c90c8771a2cf4 # delivery-v0.1.1",
          "e0aa52f1d25edeac907bf1dcf2243af4d958e5e0 # delivery-v0.2.0",
        ),
      }),
    /same shared revision/,
  );
});

test("rejects unapproved scanner ignores even with an expiry", () => {
  const check = (overrides) => assertNoScannerIgnores({ repo: "fixture", ...overrides });
  check({ trivyignore: "# No ignores\n\n" });
  assert.throws(() => check({ security: "  allow-ghsas: GHSA-aaaa-bbbb-cccc\n" }), /allow-ghsas/);
  assert.throws(
    () => check({ workspace: "auditConfig:\n  ignoreGhsas:\n    - GHSA-aaaa-bbbb-cccc\n" }),
    /ignoreGhsas/,
  );
  for (const entry of ["CVE-2026-1", "CVE-2026-1 exp:2027-01-03"]) {
    assert.throws(() => check({ trivyignore: entry }), /Trivy/);
  }
});
