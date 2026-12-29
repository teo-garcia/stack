# What makes a good starter

**Active** means maintained and tested. **Inactive** means archived, with Actions disabled and no scheduled maintenance. A missing local checkout says nothing about other consumers.

## The essentials

- Start from a fresh copy with documented runtime versions, example configuration, dependency lockfiles and a single project check.
- Use the framework’s normal architecture. Demonstrate one complete task flow. Keep product choices such as authentication and billing out of the starter.
- Preserve typed API contracts, input validation, safe errors and health checks. Correlate server logs using request IDs. Use the application logger and keep sensitive values out of diagnostics.
- Backends provide reproducible migrations and local PostgreSQL and Redis. Server-rendered frontends forward requests to the configured API. Static builds are self-contained.
- Verify tests, lint, types where applicable, production builds and security on starter changes. Preserve existing coverage floors and test a failing example when a gate changes.
- Run with external secrets. Publish only through an approved version tag. Test deployments and recovery separately from CI.

## How to apply the standards

**Required** behavior needs evidence from an existing check or a repeatable demonstration. **Recommended** guidance describes the preferred approach when the feature is needed. **Optional** features belong to the adopting project. These distinctions do not change support or remove existing checks.

Choose the smallest test that exercises the actual boundary. Put a shared HTTP guarantee in conformance, a framework behavior in its starter and an operator procedure in a release rehearsal. Reuse evidence for the same revision and scope. Record the revision, conditions, expected result and observed result. Mark gaps explicitly.

### Starting and changing an application

An adopter should be able to follow the starter README without the catalog checkout. Show how to start, verify readiness, change one feature, remove sample wiring, rebuild and diagnose a failure. Keep versions in manifests, generate types from their source and update affected instructions with each behavior change. Never edit applied migrations to remove a sample.

Prefer the framework’s integrated tools before adding dependencies. Recommend an integration point for identity, storage or background work where relevant. Billing, tenant models, notification campaigns and other product choices remain optional.

### Web frontends

- **Every site** should support keyboard navigation, a narrow viewport, accessible feedback and working assets. Open an existing non-home route directly when present and check that an unknown route returns 404. Exercise the built output. Automated accessibility checks complement a keyboard walkthrough.
- **Next.js, React Router, TanStack Start and Angular** should render the home page without a configured API. Distinguish an unset upstream from a failed request. Keep secrets on the server and request IDs consistent across the proxy. When exercising the typed sample, check loading, empty and failure states, correct a rejected field, save, reload and recover after an outage. This can be a removable integration exercise. Keep the home page independent.
- **Astro** should serve meaningful HTML with JavaScript disabled. Check the exported site at its configured origin, including canonical metadata, sitemap, assets, health, security headers and the custom 404. Use an island when interaction requires it.

### Monoliths

- Enable interactive Swagger UI at `/docs` and the OpenAPI document at `/openapi.json` in the quick start. Serve Swagger assets locally and send requests to the serving origin by default. In production both routes default to off. `DOCS_ENABLED` controls both, including any alternative documentation route.
- Show a runnable `POST /api/v1/tasks` example with the wrapped `201` response and a blank-title `422` with field errors. In Chromium, submit the example, read the saved task by ID and try the invalid title. Keep each framework’s schema generator independent.
- Keep one understandable module with a versioned API, validation, predictable errors, pagination and persistence. Compare generated client assumptions with the running API. After a rejected update, read the record back and verify the original values. Exercise transaction rollback when a feature writes several records atomically.
- Verify migrations on an empty PostgreSQL database and repeat the apply for schema or release changes. The second pass should find nothing pending. Exercise dependency loss, readiness and recovery separately from shutdown. Verify a bounded stop and resource cleanup when changing lifecycle behavior. Test in-flight draining where promised.
- For a recovery rehearsal, restore into a separate database, compare known data through the application and verify the previous release against a compatible schema. Document incompatible upgrades separately. A no-op migration rerun does not prove restore or rollback.

### Mobile

- Run Expo’s dependency checks, lint, types, coverage, security, web export and both native bundles on every PR. Keep SDK-coupled dependencies together. Never put secrets in public configuration.
- Install both Android and iOS builds when native inputs or device tests change, weekly and on the exact release revision. Shared screens and styles use the fast PR checks. Dispatch the native workflow on the PR branch when editing build or test steps. Verify cold deep links, navigation, accessible controls, background and resume, and recovery after an outage. Check transport restrictions in the generated projects. Exports alone cannot prove these behaviors.
- When adding permissions or persistent data, test denial and upgrades retaining local state. Before distribution, verify the actual signed builds on devices.

### Inactive families

These are proposed reactivation criteria. They create no scheduled work or support commitments.

- **Microservices** · Demonstrate independent startup, deployment and data ownership. Trace a versioned event between languages on a real broker. Interrupt processing, redeliver a duplicate, exhaust retries and replay the failed message. Read persistent state to prove one intended effect. Broker connectivity alone proves only connectivity.

## Verification

A starter change goes through its own repository. It needs no Stack PR. Stack uses each repository's current default branch for cross-repository checks. Record the tested revisions when preparing a release.

| Change | Checks |
| --- | --- |
| PR to main limited to root README.md, ROADMAP.md and AGENTS.md | Catalog links, script and contract tests, security deadlines |
| Other PR to main, including STANDARDS.md or docs/ | Full catalog checks, starter delivery rules, package consumers and five pairs |
| Weekly or manual CI | All active integrations |
| Push to main | Repeat the lightweight catalog tests |

Run `node --test scripts/*.test.mjs conformance/{governance/workflows,delivery/check,backend/run}.test.mjs` with Node 24 and a shell that supports brace expansion. Run `node conformance/delivery/check.mjs` after cloning all eleven starters. The delivery checks verify the read-only build, shared security policy and tag-only release boundaries.

The tested combinations are Next.js with NestJS and Django, React Router with FastAPI, TanStack Start with Spring Boot, and Angular with Gin. Use `node scripts/pair-check.mjs next nest` after installing the pair. This checks creation and listing through the frontend, a direct read, request correlation and a rejected request. It writes test data and stops the local services.

The five CI pairs also exercise Swagger UI. To include this locally, install Chromium once with `pnpm --dir next-template-fullstack exec playwright install --only-shell chromium` and run `node scripts/pair-check.mjs next nest --swagger`. Use the selected frontend’s directory for Playwright. The browser blocks external requests during the check.

## Shared releases

Check out the package candidate and its siblings in their usual repository directories. Use the package’s own checks first, then run the appropriate consumer below. Verify the version and exact tested commit before tagging. Keep the published versions available to existing consumers.

| Packages | Consumer | Command |
| --- | --- | --- |
| ESLint, Prettier, TSConfig, Vitest | Next.js with Chromium | `node conformance/shared-packages/node.mjs` |
| Ruff, mypy, pytest | FastAPI with a test database and Redis | `python3 conformance/shared-packages/python.py` |
| golangci-lint and Go test tooling | Gin | `node conformance/shared-packages/go.mjs` |

## Security exceptions

None. An exception needs explicit approval, affected versions, a reason, a review date written as `through YYYY-MM-DD` and a regression test. The current delivery check rejects scanner ignores.
