# Templates Governance

This is the only human-authored control document for the `@teo-garcia`
template portfolio. It defines the supported portfolio, observable contracts,
accepted exceptions, active work, and the evidence required to change them.

Repository `README.md` files are product and adoption documentation. They may
describe what a template does and how to use it, but they do not define
portfolio policy, lifecycle, parity, priorities, or completion state.

Code, lockfiles, tests, CI results, repository settings, and automation
dashboards are operational evidence. When prose and executable evidence
disagree, the discrepancy is active work; prose must never be used to declare
an unverified implementation complete.

## Authority and intent

- Owner and final decision maker: `@teo-garcia`.
- Optimize for delivery speed, predictable operations, low cognitive overhead,
  and maintainable templates rather than maximum feature count.
- Standardize observable behavior while preserving framework-native design.
- Keep shared packages limited to development tooling and configuration until
  repeated runtime reuse is demonstrated.
- Prefer small, reversible changes backed by an executable check.
- Git history records completed work. This file contains no completion log.

## Lifecycle and current scope

| Lifecycle  | Meaning                                                                                                                                | Portfolio gates      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Active     | Supported and expected to satisfy its lane contracts.                                                                                  | Required             |
| Paused     | Preserved but receiving no feature, parity, expansion, or modernization work. Critical security and reproducibility fixes are allowed. | Exempt until resumed |
| Planned    | Accepted direction without a supported release commitment.                                                                             | Exempt               |
| Incubating | Exploration whose contract is not yet approved.                                                                                        | Exempt               |
| Archived   | Frozen historical reference with automation disabled and no new consumers.                                                             | Exempt               |

### Active repositories

| Lane                     | Repositories                                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web                      | `next-template-fullstack`, `react-router-template-fullstack`, `tanstack-template-fullstack`, `astro-template-fullstack`, `angular-template-fullstack`                                            |
| Mobile                   | `expo-template-mobile`                                                                                                                                             |
| Backend monolith         | `nest-template-monolith`, `adonis-template-monolith`, `fastapi-template-monolith`, `django-template-monolith`, `spring-template-monolith`, `gin-template-monolith` |
| TypeScript shared config | `eslint-config-shared`, `prettier-config-shared`, `tsconfig-shared`, `vitest-config-shared`                                                                        |
| Python shared config     | `ruff-config-shared`, `mypy-config-shared`, `pytest-config-shared`                                                                                                 |
| Go shared config         | `golangci-config-shared`, `gotest-config-shared`                                                                                                                   |
| Platform                 | `observability-template-stack`                                                                                                                                     |

### Microservice pause

Effective `2026-09-02`, all microservice development is paused. The pause
includes existing repositories, their orchestration stack, and proposed
framework expansions:

- `nest-template-microservice`
- `fastapi-template-microservice`
- `spring-template-microservice`
- `microservices-template-stack`
- proposed Django, AdonisJS, and Gin microservice templates

Paused microservice repositories remain available for reference, but they do
not block active-portfolio stability and must not receive new architecture,
contract, parity, framework, deployment, or dependency-modernization work.
Critical security fixes and changes required to keep an existing checkout
reproducible are allowed. Resuming microservice development requires an
explicit governance change that names the bounded outcome and its verification
gate.

### Other lifecycle states

| Lifecycle  | Repositories or directions                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------ |
| Planned    | `click-template-layered`, `commander-template-layered`, AI/LLM reference application |
| Incubating | `terraform-template-baseline`, `helm-template-baseline`, `laravel-go-template-monolith`, `kmp-template-mobile`     |
| Archived   | `archived/react-shared`, `archived/react-native-shared`, `archived/ts-core`, `archived/python-core`                |

Do not promote a planned or incubating repository to Active until it has an
independent remote, a reproducible verification command, a documented
observable contract, and a concrete adoption path.

## Required verification gates

Each Active repository must provide one canonical local check matching its CI
gate. Restores use the committed lockfile and production builds must be
reproducible from a clean checkout.

On managed workstations, agents must not install, remove, downgrade, or switch
the host JDK. Java gates use the IT-approved patched JDK already present; when
none is configured, use repository containers and CI. Containerized checks
must record the resolved `java -version`, and any host JDK change requires
explicit owner and IT approval.

| Family                | Required local gate                                                              |
| --------------------- | -------------------------------------------------------------------------------- |
| Node.js application   | `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm build`                     |
| Python application    | `uv sync --frozen`, `make check`, `make build`                                   |
| Java application      | `make check`, `make build`                                                       |
| Go application        | `make check`, `make build`; integration tests remain an explicit additional gate |
| Node.js shared config | `pnpm install --frozen-lockfile`, `pnpm check`, packed-artifact verification     |
| Python shared config  | `uv sync --frozen`, lint, format check, package build, and installed CLI smoke   |
| Go shared config      | `make check` and consumer smoke where the package exposes a tool                 |
| Compose platform      | `make check`                                                                     |

Portfolio verification must additionally prove:

- every submodule is initialized, classified, and reachable through the
  documented clone path;
- Active repositories contain their required manifests, lockfiles, CI,
  security workflow, license, product README, and runtime assets;
- Compose files render without errors, and production images build;
- a fresh checkout does not depend on untracked local files or host-installed
  databases, caches, or brokers;
- local `check` and CI cover the same contract, or the difference is explicit;
- shared configuration packages are tested against real consumers before
  release;
- repository lifecycle, GitHub settings, and dependency automation agree.

### Security enforcement

Every Active application runs security checks on every pull request and push
to `main`, as well as a weekly scheduled scan. The stable `Security` check
requires both the shared scanner policy and the ecosystem dependency audit
where one exists. High and critical Trivy findings with an available fix fail
the scan; dependency review rejects high and critical newly introduced
vulnerabilities. Security workflows must not use path filters because their
required merge check must run for every pull request.

GitHub must require the application's canonical CI check and `Security` before
merging into `main`. Dependency graph must be enabled for dependency review.
Accepted risks name the affected dependency and advisory, explain the reviewed
exposure, and have an explicit expiry. The portfolio checks these deadlines
daily even when there are no code changes. Scanner ignores (`pnpm`
`auditConfig.ignoreGhsas`, dependency review `allow-ghsas`, and `.trivyignore`)
must name an accepted risk for that repository, and Trivy ignores must expire
no later than it; the delivery conformance rejects anything else.

Gin's application runtime uses Go 1.27.4 or newer. Shared Go tooling requires
Go 1.26.11 or newer: it stays on the oldest upstream-supported Go release so
consumers keep the widest supported range, and golangci-lint 2.13+ cannot be
built with Go 1.25, which left upstream support on 2026-08-19.

## Observable contracts

### All application templates

- Environment input is validated at startup and secrets are never committed.
- External services run through Compose for local development.
- Development and production start paths are documented and reproducible.
- Logs are structured in production and include a request or correlation ID
  where requests exist.
- Health checks, shutdown behavior, and operational failures are observable.
- CI runs the canonical check and production build; checks may not be disabled
  to manufacture a passing result.
- `AGENTS.md` holds what a coding agent cannot learn from the code: unwritten
  rules, their reasons, and pitfalls. It does not repeat commands or the README.
- Dependency and action updates are reviewed through Renovate under the policy
  below.

### AWS distribution

AWS is the portfolio's single cloud reference. This decision does not prevent a
consumer from choosing another host, but the portfolio does not maintain a
cross-cloud abstraction or claim parity with other providers.

Every Active application must have a checked distribution path that consumes
its canonical build artifact without changing framework internals:

| Profile             | Active consumers                                                                                                                     | Required contract                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Container service   | All six backend monoliths plus `next-template-fullstack`, `react-router-template-fullstack`, `tanstack-template-fullstack`, and `angular-template-fullstack`       | Immutable OCI image, explicit port and health path, environment and secret boundaries, dependency wiring, migration step, and rollback. |
| Static web          | `astro-template-fullstack` and the Expo web export                                                                                    | Versioned static artifact, routing and TLS boundary, cache behavior, configuration injection, health smoke, and atomic rollback.        |
| Native mobile       | Expo iOS and Android                                                                                                                  | Remains owned by Expo-native tooling; AWS distribution work must not claim, publish, or replace native releases.                         |

PostgreSQL and Redis are attached only where the application contract requires
them. Application repositories provide values and smoke fixtures; infrastructure
owns AWS resources, networking, state boundaries, secrets integration, routing,
and teardown. Kubernetes resources are excluded from this profile and governed
separately below.

All required authoring, validation, security scanning, testing, and learning
workflows must run locally with open-source tooling and without cloud
credentials. Repository gates must not contact AWS, run `apply`, create remote
state, or require a paid SaaS product. A cost-bearing AWS component may be
documented only as an explicit production alternative; it is not part of the
default implementation when no generally available no-cost path exists.
Infrastructure configuration must retain an OpenTofu-compatible execution path;
HCP Terraform, Terraform Cloud, and other hosted control planes are optional and
must not be required.

A live AWS deployment is claimed only after an owner-authorized disposable run
fits within an account's currently available no-cost allowance, records the
resources and expected cost, passes the application smoke, and proves teardown.
Offline plans, mocked tests, and local emulation are valuable evidence but must
never be described as a live deployment.

The checked offline baseline now lives in `terraform-template-baseline`: its
default plan creates zero resources, its catalog covers 11 of the 12 Active
applications (`angular-template-fullstack` is not in it yet), and mocked
plan-only tests exercise every catalog consumer. The four server-rendered web
templates publish immutable images only on explicit `v*`
tags, while Astro and Expo web retain versioned static artifacts. Spring exposes
a finite same-image Flyway runner. This completes the credential-free authoring
slice; the Active work item remains open because no owner-authorized live AWS
matrix, cost record, rollback proof, or teardown proof exists yet.

### Web templates

| Surface      | Contract                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------- |
| Port         | Development and production start on `3000`.                                                           |
| Health API   | `GET /api/health` returns `status`, `timestamp`, `version`, and dependency `checks` where applicable. |
| Health UI    | Every page exposes pending, resolved, and unreachable states with accessible status text.             |
| Route states | Loading, error with recovery, and not-found behavior use framework-native boundaries.                 |
| Theme        | Web templates provide light, dark, and system modes.                                                  |
| Titles       | Page titles use the `{shortName} &#124; {page}` pattern.                                              |
| Not found    | Unknown pages render the not-found UI with HTTP `404`.                                                |
| Operations   | Server-rendered templates expose `/api/metrics` (`http_requests_total` and `http_request_duration_seconds` by `method`, bounded `route` pattern, and `status`; `METRICS_ENABLED=false` returns `404`), validate or generate an echoed `x-request-id`, write JSON request logs in production, export OTLP traces only when `OTEL_ENABLED=true`, answer malformed paths promptly with `400` or `404`, and shut down gracefully. Served static files keep an asset route label, including `304` revalidations; `redirect` and `unmatched` cover only requests no route or asset served. |
| Security headers | The production runtime itself sends the Content Security Policy, opener, permissions, referrer, content-type, and frame headers, not only the hosting layer. Known gap: `astro preview` omits them on its own `404` responses. HSTS belongs to the deployment. |
| Backend      | Server-rendered templates forward same-origin `/api/v1` to `API_BASE_URL` at runtime, without cookies or authorization, with a body limit, a timeout, and `503`, `502`, or `504` error envelopes. Client types are generated from the backend's `/openapi.json` and read by path, never written by hand. |
| Pairs        | Superproject CI (`web-backend`) starts six web and backend pairs with `scripts/dev.mjs` and, through `/api/v1`, checks create, list, a direct backend read, and the exact `422` envelope. It is not yet a required check. |
| Accessibility | Playwright runs axe on the home and not-found pages in light and dark; any serious or critical violation fails. |
| Verification | Unit tests, production build, and a Playwright smoke covering the app shell and health behavior; server-rendered templates also run the shared web conformance with `telemetry: true`. |

React templates keep components, hooks, and test helpers local. Next.js is the
visual reference, but matching its internal file structure is not required.

### Mobile template

- Expo owns development, export, and native build flows.
- Environment and import aliases agree across TypeScript, Babel, Metro, and
  Expo configuration.
- Health state and product language align with web where the platform permits.
- The shared mobile conformance (`conformance/mobile`) drives a release build
  with Maestro against a stub of the backend health contract: pending, `ok`,
  `degraded`, and `down` (both `503`), an invalid body, and an unreachable
  backend must each surface as CHECKING, OK, DEGRADED, DOWN, or UNREACHABLE in
  accessible text on the `health-status` element within 30 seconds. Every
  mobile template runs it in CI; Expo runs it on an Android emulator on every
  pull request, and on an iOS simulator weekly, on demand, and on pull requests
  that change native inputs. The iOS job also asserts that the conformance
  build keeps App Transport Security at Expo's default (local networking only).
- Theme follows the operating system; a web-style theme switch is not required.
- Native release channels, updates, and crash reporting require an explicit
  decision before production adoption.

### Backend monoliths

Framework implementations may differ, but the public HTTP and operational
surface must match.

PostgreSQL and an ecosystem-native ORM are the persistence baseline. Schema
migrations remain explicit deployment steps owned by dedicated migration tools;
ORM startup must not mutate production schemas.

| Repository                  | ORM                       | Migration tool |
| --------------------------- | ------------------------- | -------------- |
| `nest-template-monolith`    | Prisma                    | Prisma Migrate |
| `adonis-template-monolith`  | Lucid                     | Lucid          |
| `fastapi-template-monolith` | SQLAlchemy                | Alembic        |
| `django-template-monolith`  | Django ORM                | Django         |
| `spring-template-monolith`  | Spring Data JPA/Hibernate | Flyway         |
| `gin-template-monolith`     | GORM                      | golang-migrate |

| Surface       | Contract                                                                                                                                     |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| API           | Versioned REST routes live under `/api/v1`.                                                                                                  |
| Success       | JSON contains `success: true`, request metadata, `data`, and optional pagination metadata.                                                   |
| Failure       | JSON contains `success: false`, `message`, structured `error`, and request metadata.                                                         |
| Fields        | JSON and OpenAPI use camelCase. A task has `createdAt`, `description`, `id`, `priority`, `status`, `title`, and `updatedAt`. An `id` is an opaque string. |
| Invalid input | A `422` has `error: "ValidationError"` and `errors`, an object that maps each rejected field or query parameter to a non-empty array of messages, such as `{"title": ["must not be blank"]}`. When the body is not an object, the key is `body`. |
| Input         | Invalid values, wrong types, unknown fields, blank titles, titles over 255 characters, descriptions over 2000, and bad query values return `422`; broken JSON returns `400`; an absent or malformed id returns `404`. `PATCH` leaves omitted fields alone and clears a description sent as `null`. Bad input never causes a `500`. |
| Errors        | Responses never contain SQL, driver messages, or stack traces. Details go to the logs. |
| Unknown route | Returns an error-envelope `404`, never a framework-generated `500`.                                                                          |
| Health        | `/health` and `/health/ready` return the same readiness report; `/health/live` has no dependency checks.                                     |
| Health schema | `status` is `ok`, `degraded`, or `down`; shared checks are `database` and `redis`; non-`ok` readiness returns `503`.                         |
| Documentation | OpenAPI UI is `/docs`; the document is `/openapi.json`. Web templates generate their client types from it, so paths (`/api/v1/tasks/{id}`), query parameters, required and nullable fields, inputs, and the `422` body are documented exactly.                                        |
| Operations    | `/metrics`, structured logs, traces, request IDs, CORS from environment, security headers, rate limiting, and graceful shutdown are present. |
| Rate limits   | Counted per client. `TRUST_PROXY_HOPS` (default `0`) says how many proxies append to `X-Forwarded-For`; the bundled nginx profile sets `1`. A `429` carries `Retry-After` and the `x-ratelimit-*` headers. |
| Outages       | Without Redis, requests keep working; rate limiting is skipped or counted per process until it returns. Without PostgreSQL, requests fail within 10 seconds and readiness answers `503` within 6. The application recovers without a restart. |
| Labels        | `x-request-id` is replaced unless it matches `[A-Za-z0-9._-]{1,128}`. Requests that match no route share the metric label `route="unmatched"`. |
| Data          | Migrations are explicit, repeatable, deployment-safe, and separate from application startup.                                                 |
| Verification  | The same black-box suite (`conformance/backend`) runs against every backend in production mode, including PostgreSQL and Redis outages, in addition to framework-native tests. Its own tests prove that it rejects a backend breaking each rule. |

### Shared configuration packages

- Packages contain configuration and development tooling only, not runtime
  application primitives.
- Public exports, peer requirements, packed contents, and SemVer compatibility
  are explicit.
- Synthetic fixtures do not replace a release-time smoke against a real Active
  consumer.
- A release tag must match the package version and pass packed-artifact checks.

### Observability platform

- The stack validates Compose and provisioned dashboards without requiring an
  application repository.
- Backend metrics, logs, and traces use stable names and bounded-cardinality
  labels that allow one shared dashboard model.
- Template-specific instrumentation remains in the consuming application.
- The required production profile is open-source-first: OpenTelemetry,
  Prometheus-compatible metrics, Loki-compatible logs, Tempo-compatible traces,
  Grafana dashboards, and Alertmanager-compatible routing must work without a
  mandatory hosted observability vendor.
- Cheap operation is an explicit contract, not an assumption. Default retention,
  trace sampling, label cardinality, resource limits, storage growth, and alert
  volume are bounded and documented; a cost estimate and its assumptions are
  reviewed before any live deployment.
- A compact single-node or local profile is the default learning and small-load
  path. High availability, managed storage, and hosted integrations are optional
  production alternatives and must not be required by repository checks.

The checked compact profile now lives in `observability-template-stack`. It
adds durable bounded storage, collector-side sampling, explicit resource and
cardinality limits, authenticated Grafana plus loopback-only host access,
static HTTP/TLS probes, 30-day SLO recording rules, Alertmanager-compatible
routing, generated reliability dashboards, and a credential-free
outage/recovery drill. The four server-rendered web applications now expose the
web operations contract above, enforced by the shared web conformance suite.
The Active work item remains open until every deployment installs a tested
notification receiver, real static deployments provide targets and access
signals, and a live small-load cost/restore review is recorded; the last two
depend on the AWS application distribution item.

## Approved exceptions

| Scope                       | Exception                                                                               | Reason and review condition                                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `gin-template-monolith`     | Applies response envelopes through explicit responders rather than wrapping middleware. | The wire contract is identical and explicit responders avoid route skip lists. Review only if the public contract changes.      |
| `gin-template-monolith`     | Serves a self-contained OpenAPI page rather than a bundled Swagger UI dependency.       | Avoids an external runtime asset while preserving `/docs` and `/openapi.json`.                                                  |
| `fastapi-template-monolith` | May additionally expose `/redoc`.                                                       | It does not replace the canonical documentation paths.                                                                          |
| `expo-template-mobile`      | Has no manual theme switch.                                                             | Native behavior follows the operating-system color scheme.                                                                      |
| Coverage thresholds         | Thresholds may differ by repository.                                                    | Commands, source inclusion, reporters, and honest measurement are shared; a strong suite is not weakened to match a weaker one. |

Exceptions are not defects. Any unlisted failure to meet a required contract is
active work or requires a governance decision before it is accepted.

## Dependency automation

- Active repositories receive immediate security updates, grouped patch/minor
  updates on a predictable schedule, and separately reviewed majors.
- A repository's security updates are grouped into one pull request, so one
  unfixed advisory cannot keep another fix's `Security` check red. Groups whose
  updates are all patches, security fixes included, merge automatically once
  every required check passes. Security fixes that change a minor or major
  version open immediately but wait for review: an advisory can be matched to
  the wrong copy of a package, and a forced major breaks callers CI may not
  exercise.
- Dashboard approval gates whether an update is proposed. An approved update
  still merges only through the same required checks.
- Major updates require dashboard approval and must not be hidden inside a
  general dependency group.
- Python interpreter minors, Go toolchain minors, and container base image
  minors are runtime migrations requiring dashboard approval. Update CI,
  publishing, version constraints, and container runtimes together only after
  dependency support and matching validation are available.
- Python lockfiles follow declared ranges: Renovate updates `uv.lock` per
  package and runs weekly lockfile maintenance, which always waits for review.
  Build-tool images such as `uv` follow the routine flow; only runtime base
  images require approval.
- Application Go toolchain patches keep the `go` directive and Go images in one
  aligned update. Renovate never raises the `go` directive of shared Go
  tooling; that consumer minimum moves only through a change to this file.
- Shared-config releases are reviewed before tagging: the superproject pins the
  release commit and its real-consumer jobs must pass. Consumer updates then
  follow the normal patch and minor flow without a second approval.
- Application releases: set the version in a PR, wait for green `main`, then
  create the GitHub release `vX.Y.Z`. In container repositories the tag also
  publishes a public `linux/amd64` image with an SBOM and signed provenance, so
  each release needs the owner's approval. Never move or reuse a tag.
- Renovate concurrency must be explicit and low enough that every open PR can
  be reviewed; inherited defaults are not portfolio policy.
- Paused repositories receive critical security updates only.
- Planned and incubating repositories have dependency automation disabled until
  promotion.
- Archived repositories have Renovate disabled and open automation work closed.
- Repeated configuration belongs in one versioned preset with repository-local
  overrides only when behavior genuinely differs.

## Active work

Only unfinished work appears here. At most three items may be `Now`. When an
item meets its evidence requirement, remove it; do not retain a completed row.
Resume work from the first listed item; items are deliberately ordered so no
separate roadmap is needed. A step marked "owner decides" waits for
`@teo-garcia`: do the rest of the row and stop there. Open owner decisions on
2026-12-22: release Expo `v0.2.1` (v0.2.0 cannot generate the iOS project),
release `gotest-config-shared` `v0.1.1`, make `web-backend` required, and steps
(b) and (c) of "Expo cost per change".

| Status | Priority | Scope                          | Outcome required                                                                                                                                                                     | Evidence required                                                                                                                                                                                                                              |
| ------ | -------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next   | P2       | Shared package updates         | The high and critical alerts in `vitest-config-shared` and `eslint-config-shared` are fixed on `main`. Their Renovate updates were stuck because `check` runs `pnpm audit --audit-level=high` against a lockfile that still held the vulnerable versions. `eslint-config-shared#23` last ran before the fix; let Renovate rebase it. | The open Renovate pull requests in both repositories pass or are closed with a reason. |
| Next   | P1       | Expo cost per change           | Expo needs about as many fixes as the web templates (8 fix or CI commits in 30 days, the same as Next), but each one costs far more. Android conformance takes 10 to 18 minutes and iOS about 30. Expo carries 32 pnpm overrides (Next 6, Angular 0), mostly to hold advisories in Expo's build tooling, and two keep the app working: `lightningcss` for the NativeWind 5 preview and `@xmldom/xmldom` 0.8 for `@expo/plist`. Native breakage hides from unit tests: a Renovate update on 2026-11-26 broke iOS project generation unnoticed until 2026-12-21, which the iOS job now catches. Emulator infrastructure fails on its own (a corrupted NDK download, a Maestro driver that does not start) and needs a manual rerun. In order: (a) retry the emulator and simulator step once on an infrastructure failure only, never on a failed assertion; (b) owner decides whether the blocking `pnpm audit` covers only dependencies that ship in the app, with build-tool advisories tracked as dated alerts instead. This changes Security enforcement for every pnpm template; (c) owner decides whether to leave the NativeWind 5 preview (for NativeWind 4 or React Native styles), which removes the `lightningcss` pin; (d) drop each override its parent package no longer needs, proving it with a passing iOS and Android prebuild. | A simulated driver-startup failure is retried once and a failed assertion still fails; decisions (b) and (c) are recorded here with their date; the override count is lower and both prebuilds and conformance runs pass. |
| Next   | P1       | Paused microservice security   | Close the open alerts without resuming development: refresh the Nest lockfile (its critical alerts sit in development tooling, plus proxy-addr, which needs a malformed trusted subnet to matter), and apply one combined lockfile update on `fastapi-template-microservice` in place of its seven single-package PRs, which fail `pip-audit` one by one. Make the Nest audit blocking (`continue-on-error` hides every finding today) and enable Dependabot alerts on the Spring and stack repositories. | No open critical alert and no runtime-reachable high alert on any paused repository; each security scan passes and is shown to fail on a vulnerable lockfile. |
| Next   | P1       | Behavioral quality gates       | Every enforced gate proves it rejects a bad input instead of matching declared configuration text. Known gaps: conformance assertions that read config strings, tool versions pinned in more than one place, CI jobs that do not assert the interpreter or tool version they actually ran, and no gate on security alert age (a transitive esbuild alert stayed open on next and tanstack from August to November while waiting for lockfile maintenance). | Each gate has a negative fixture that must fail; CI records and asserts the resolved interpreter and tool versions; the governance check fails when an Active repository has a Dependabot alert open longer than an agreed window per severity. |
| Next   | P2       | Pair gating                    | Make `web-backend` a required superproject check (a ruleset change, so the owner decides) and compare each web template's generated client types with the backend's live `/openapi.json`, so schema drift fails before release. | The ruleset requires `web-backend`; a deliberate schema change in one backend turns the comparison red. |
| Next   | P2       | Template depth                 | Coverage counts are now honest; the earlier Gin 16.9% was a counting bug, since fixed in `gotest-config-shared`. Line coverage on 2026-12-21: Adonis 95%, Django 86%, FastAPI 86%, Angular 86%, Gin 79% (with Postgres), TanStack 79%, React Router 77%, Spring 76%, Nest 68%, Expo 66%, Next 65%, Astro 43% (v8 cannot measure `.astro` files, so this covers scripts only). Test the weakest paths first: backend database, migration, and readiness failures (Gin `migrate.go` and `tracing.go` are untested), Next proxy and server code, Astro pages, and frontend security headers. Drop Gin's duplicate-block workaround in its Makefile once a `gotest-config-shared` release includes the fix. Also align GitHub merge settings (next and react-router allow only rebase merges), prune stale local and remote branches, and add pinned development environments (mise or devcontainer) and unused-code checks (knip or the ecosystem equivalent) to Active templates. | Coverage targets agreed per template and met; repository settings are checked by the portfolio gate; each Active template documents and verifies the added tooling. |
| Blocked | P1       | AWS application distribution   | On hold until the owner lifts it. Start with one web and backend pair: it is the largest gap, because no template has run in a live deployment. Turn `terraform-template-baseline` into the AWS reference for every Active application through explicit container-service and static-web profiles; preserve framework-native artifacts, keep native Expo releases separate, and introduce no cross-cloud or paid-only abstraction. | Formatting, validation, linting, security scanning, mocked tests, and deterministic plans pass without credentials for every consumer fixture; an owner-authorized disposable AWS matrix that fits the account's current no-cost allowance proves each app's routing, TLS boundary, secrets, PostgreSQL/Redis wiring where required, migrations, health, rollback, database backup and restore, and teardown before live distribution is claimed. |
| Next   | P1       | Production operations          | Extend the observability contract into a deployment-owned, open-source-first production profile with measurable reliability, bounded resource usage, and no mandatory hosted vendor. | Container runtimes export durable metrics, logs, and traces; static distributions expose availability, delivery, and access signals; each profile has an availability/latency SLO, Alertmanager-compatible routing, access controls, retention and sampling limits, cardinality/resource budgets, cost assumptions, and an operator runbook exercised by a failure drill. |
| Blocked | P2       | Kubernetes delivery            | On hold until the owner lifts it. Activate `helm-template-baseline` as a separate delivery layer for every container-service consumer, reusing immutable application images and keeping cluster provisioning, static sites, and Expo native releases out of the chart contract. | Chart linting, schema validation, render tests for every consumer, and a disposable local cluster smoke prove probes, configuration and secret wiring, resources, autoscaling, disruption handling, ingress/TLS, migration execution, observability attachment, rollback, and teardown without requiring a paid cluster. |
| Blocked | P2      | Python upstream compatibility  | Lift three holds as soon as upstream support lands, each as one verified change. (1) Python 3.15: move CI, `.python-version`, `requires-python`, Docker images, and mypy/ruff targets together; uvicorn (declares 3.14), gunicorn (3.13), and asyncpg (3.14) do not declare 3.15 yet. (2) FastAPI `<0.137`: FastAPI 0.137 nests included routers and slowapi 0.1.10 cannot see them, so rate limiting silently stops. (3) SQLAlchemy `<2.1`: opentelemetry-instrumentation-sqlalchemy supports `<2.1.0` only. Each hold is commented in `fastapi-template-monolith/pyproject.toml`. | (1) uvicorn, gunicorn, and asyncpg declare 3.15 on PyPI, CI logs show the 3.15 interpreter, and database-backed suites, image smoke, and the Python shared-consumer job pass. (2) `tests/test_rate_limit.py` passes on the newest FastAPI. (3) `tests/test_telemetry.py` passes on the newest SQLAlchemy. |
| Blocked | P2      | Laravel Go incubation          | `laravel-go-template-monolith` (Incubating, Laravel Go v0.2.0 beta; v0.4.0 is out and, in a scratch copy, passed `go vet` and the in-process tests without code changes) passes the backend monolith contract unchanged in its own CI against a production-mode server with explicit migrations. Before promotion: approve its deviations here (hand-written OpenAPI document, forward-only migrations with no rollback, `/health*` exempt from Laravel's TrustHosts so probes by IP work, `:` accepted in `x-request-id`, and `X-Forwarded-Host` trusted when `TRUST_PROXY_HOPS` is above zero), make the Go shared-package conformance check every Go consumer (it names Gin only), and add the repository to the delivery and security consumer checks. | First, v0.4.0 passes CI, backend conformance, and container smoke. Then Laravel Go publishes a stable release; the template moves to it with CI, Security, and container smoke green; superproject CI runs the Go shared-package and delivery checks against it. |
| Blocked | P3      | Transitive alerts              | Close the remaining medium and low alerts as their parent packages release updates, without new major-version overrides: ajv through ESLint on react-router, css-what through Astro's svgo, glob and minimatch through OpenTelemetry's resource detector on adonis and nest, and on Expo css-what through react-native-svg plus glob and minimatch through Expo tooling. None of the Expo packages is in the app bundle; css-what would be if a project imports `react-native-svg/css`, so do not use that with untrusted SVG files. No Active application has an open high or critical alert. | Every Active repository shows zero open Dependabot alerts, or the alert is limited to a parent package with no fixed release. |
| Next   | P3       | Kotlin Multiplatform incubation | Incubate `kmp-template-mobile` with shared Kotlin domain, networking, and data layers and Compose Multiplatform UI on Android and iOS, passing the mobile conformance. Gradle uses the IT-approved JDK or containers under the managed-workstation rule; native releases stay outside AWS distribution. | Independent remote; `make check` and `make build` pass for Android on Linux CI and iOS on a macOS runner; the mobile conformance passes on both platforms. |
| Next   | P2       | Microservice stack proof       | Make the stack test the templates instead of itself. Today no application code calls the NATS publishers or consumers, the smoke publishes its own dead letter, FastAPI declares a dead-letter subject but never publishes to it, Spring is not in the stack, and the stack has no CI. Drive the real Nest and FastAPI publisher and consumer, and confirm the Nest production image builds (`docker/Dockerfile` line 53 puts shell syntax in `COPY`). | Stack smoke runs in CI, and breaking acknowledgement, retry, or dead-letter handling in either template turns it red. |
| Next   | P3       | Microservices resumption       | Start only when a real service needs it and the stack proof passes. Resume the NestJS and FastAPI services as a bounded reliability slice: backend contract parity first, then transactional outbox, idempotent consumption, dead-letter replay, and trace propagation. Add no framework variants; a Laravel Go microservice waits for a stable Laravel Go release and a supported broker (v0.4.0 offers database, Redis, and SQS queues, with no NATS support found). | Governance pause is explicitly lifted for the slice; crash and redelivery tests lose no event and apply each effect once; one trace spans both services; versioned events, replay, SLOs, and rollback are proven. |
| Next   | P2       | AI reference application       | Build an opt-in reference application from existing templates without adding volatile provider or model dependencies to baseline templates.                                          | One bounded use case proves provider isolation, structured output validation, evaluation fixtures, cost and latency telemetry, secret handling, failure behavior, and a deterministic non-network test path.                                   |
| Next   | P3       | Catalog expansion              | Add a non-React web template (SvelteKit first) only after dependency automation stays green unattended for several weekly cycles. Laravel Go and Kotlin Multiplatform incubate under their own rows by owner decision on 2026-12-04; native mobile is Kotlin Multiplatform, not separate SwiftUI and Jetpack Compose templates. | Several consecutive unattended Renovate cycles with green `main` branches; any new template meets every Active contract before promotion. |

## Change protocol

1. Identify the affected lifecycle, lane, observable contract, and rollback.
2. Add or update the executable check that proves the intended behavior.
3. Make the smallest repository change that satisfies the check.
4. Run the repository gate and the affected portfolio conformance gate.
5. Record only enduring policy or an unfinished gap here.
6. Remove completed work immediately; Git and CI retain the evidence.

No framework family, runtime baseline, package manager, public API contract,
deployment assumption, persistence system, broker, authentication model, or
shared runtime dependency may change without updating this file first.
