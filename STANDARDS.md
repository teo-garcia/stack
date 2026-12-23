# What makes a good starter

**Active** means maintained and tested. **Inactive** means archived, with Actions disabled and no scheduled maintenance. A missing local checkout says nothing about other consumers.

## The essentials

- Start from a fresh copy with documented runtime versions, example configuration, dependency lockfiles and a single project check.
- Use the framework’s normal architecture. Demonstrate one complete task flow. Keep product choices such as authentication and billing out of the starter.
- Preserve typed API contracts, input validation, safe errors and health checks. Correlate server logs using request IDs. Use the application logger and keep sensitive values out of diagnostics.
- Backends provide reproducible migrations and local PostgreSQL and Redis. Server-rendered frontends forward requests to the configured API. Static builds are self-contained.
- Verify tests, lint, types where applicable, production builds and security on starter changes. Preserve existing coverage floors and test a failing example when a gate changes.
- Run with external secrets. Publish only through an approved version tag. Test deployments and recovery separately from CI.

## Verification

A starter change goes through its own repository. It needs no Stack PR. Stack uses each repository's current default branch for cross-repository checks. Record the tested revisions when preparing a release.

| Change | Checks |
| --- | --- |
| Catalog and documentation | Catalog links, script and contract tests, security deadlines |
| Integration code, automation or unknown files | Full catalog checks, starter delivery rules, package consumers and five pairs |
| Weekly or manual CI | All active integrations |
| Push to main | Repeat the lightweight catalog tests |

Run `node --test scripts/*.test.mjs conformance/{governance/workflows,delivery/check,backend/run}.test.mjs` with Node 24 and a shell that supports brace expansion. Run `node conformance/delivery/check.mjs` after cloning the ten starters. The delivery checks verify the read-only build, shared security policy and tag-only release boundaries.

The tested combinations are Next.js with NestJS and Django, React Router with FastAPI, TanStack Start with Spring Boot, and Angular with Gin. Use `node scripts/pair-check.mjs next nest` after installing the pair. This checks creation and listing through the frontend, a direct read, request correlation and a rejected request. It writes test data and stops the local services.

## Shared releases

Check out the package candidate and its siblings in their usual repository directories. Use the package’s own checks first, then run the appropriate consumer below. Verify the version and exact tested commit before tagging. Keep the published versions available to existing consumers.

| Packages | Consumer | Command |
| --- | --- | --- |
| ESLint, Prettier, TSConfig, Vitest | Next.js with Chromium | `node conformance/shared-packages/node.mjs` |
| Ruff, mypy, pytest | FastAPI with a test database and Redis | `python3 conformance/shared-packages/python.py` |
| golangci-lint and Go test tooling | Gin | `node conformance/shared-packages/go.mjs` |

## Security exceptions

None. An exception needs explicit approval, affected versions, a reason, a review date written as `through YYYY-MM-DD` and a regression test. The current delivery check rejects scanner ignores.
