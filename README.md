<div align="center">

# Templates

**Production-ready starters, shared configuration packages, and local platform
stacks for building consistent applications**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Git submodules](https://img.shields.io/badge/Git-submodules-F05032?logo=git&logoColor=white)](https://git-scm.com/book/en/v2/Git-Tools-Submodules)

Maintained by [@teo-garcia](https://github.com/teo-garcia)

</div>

---

## Start a project

1. Pick one template from the catalog.
2. Create your repository from it:

   ```bash
   gh repo create my-app --template teo-garcia/next-template-fullstack --private --clone
   ```

3. Follow that repository's README. Each one starts from a fresh clone.

`--template` copies the latest `main`. Every template in the table below also has
tagged releases: note the version you started from, and use the release's source
archive when you need exactly that version. All except Astro and Expo publish a
`linux/amd64` container image at `ghcr.io/teo-garcia/<template>`.

Each template has an `AGENTS.md` with the conventions and pitfalls a coding agent
cannot learn from the code itself.

Every template is independent: you do not need this repository, or any other
template, to use one.

## Catalog

| Lane    | Template                                                             | Built with                   | Port   |
| ------- | -------------------------------------------------------------------- | ---------------------------- | ------ |
| Web     | [`next-template-fullstack`](next-template-fullstack)                 | Next.js, React               | `3000` |
| Web     | [`react-router-template-fullstack`](react-router-template-fullstack) | React Router, React          | `3000` |
| Web     | [`tanstack-template-fullstack`](tanstack-template-fullstack)         | TanStack Start, React        | `3000` |
| Web     | [`astro-template-fullstack`](astro-template-fullstack)               | Astro, static output         | `3000` |
| Web     | [`angular-template-fullstack`](angular-template-fullstack)           | Angular with SSR             | `3000` |
| Mobile  | [`expo-template-mobile`](expo-template-mobile)                       | Expo, React Native           | `8081` |
| Backend | [`nest-template-monolith`](nest-template-monolith)                   | NestJS, Prisma               | `3000` |
| Backend | [`adonis-template-monolith`](adonis-template-monolith)               | AdonisJS, Lucid              | `3333` |
| Backend | [`fastapi-template-monolith`](fastapi-template-monolith)             | FastAPI, SQLAlchemy          | `8000` |
| Backend | [`django-template-monolith`](django-template-monolith)               | Django, Django Ninja         | `8000` |
| Backend | [`spring-template-monolith`](spring-template-monolith)               | Spring Boot, JPA             | `3000` |
| Backend | [`gin-template-monolith`](gin-template-monolith)                     | Gin, GORM                    | `3000` |

[`laravel-go-template-monolith`](laravel-go-template-monolith) is incubating:
it meets the backend contract, but Laravel Go is still in beta. The
microservice templates are paused; do not start new work from them.

### Combining a web app and a backend

Run any server-rendered web template with any backend from this repository:

```bash
git submodule update --init next-template-fullstack nest-template-monolith
node scripts/dev.mjs next nest
```

It starts the backend's PostgreSQL and Redis in Docker, applies the migrations,
runs the backend on port `3001` and the web app on `3000`, and stops everything it
started on Ctrl-C. It lists anything missing, such as uninstalled dependencies,
before it starts. `node scripts/dev.mjs --help` shows the choices.

This works because every backend serves the same API under `/api/v1`: the same
fields, string ids, response envelope, and error codes, and one format for
validation errors. The shared tests in [`conformance/backend`](conformance/backend)
enforce this, including the types in each API document and what happens when
PostgreSQL or Redis is down.

The Next.js, React Router, TanStack, and Angular templates forward `/api/v1` to the
address in `API_BASE_URL` and include a typed client. `pnpm api:types` generates its
types from the backend's API document, so a changed backend shows up as a type
error. Astro is static and has no server to forward requests.

### What is not included

Templates leave out choices that depend on the product: authentication, email,
file storage, payments, and background jobs. A live AWS deployment has not been
proven yet either; see the [AWS baseline](#aws-distribution-baseline).

## Shared tooling

| Ecosystem     | Packages                                                                                                                                                                                 |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript    | [`eslint-config-shared`](eslint-config-shared), [`prettier-config-shared`](prettier-config-shared), [`tsconfig-shared`](tsconfig-shared), [`vitest-config-shared`](vitest-config-shared) |
| Python        | [`ruff-config-shared`](ruff-config-shared), [`mypy-config-shared`](mypy-config-shared), [`pytest-config-shared`](pytest-config-shared)                                                   |
| Go            | [`golangci-config-shared`](golangci-config-shared), [`gotest-config-shared`](gotest-config-shared)                                                                                       |
| Observability | [`observability-template-stack`](observability-template-stack)                                                                                                                           |

### Compatibility and release consumers

Shared package releases are checked as built artifacts inside representative
Active templates. The package repositories still own their complete synthetic
preset matrices; these consumers prove that the packages also compose in real
applications.

| Package                  | Supported baseline                                               | Release consumer            |
| ------------------------ | ---------------------------------------------------------------- | --------------------------- |
| `eslint-config-shared`   | Node 24+, ESLint 10, and the peer ranges declared by the package | `next-template-fullstack`   |
| `prettier-config-shared` | Node 24+ and Prettier 3                                          | `next-template-fullstack`   |
| `tsconfig-shared`        | Node 24+; preset-specific framework and TypeScript requirements  | `next-template-fullstack`   |
| `vitest-config-shared`   | Node 24+, Vitest 4, and Vite/React peers declared by the package | `next-template-fullstack`   |
| `ruff-config-shared`     | Python 3.12+ and Ruff 0.8+                                       | `fastapi-template-monolith` |
| `mypy-config-shared`     | Python 3.12+ and mypy 1.14+                                      | `fastapi-template-monolith` |
| `pytest-config-shared`   | Python 3.12+, pytest 9.0+, and pytest-cov 6+                     | `fastapi-template-monolith` |
| `golangci-config-shared` | Go 1.26.11+ and golangci-lint 2.15+                              | `gin-template-monolith`     |
| `gotest-config-shared`   | Go 1.26.11+                                                      | `gin-template-monolith`     |

Before a package is tagged, update its submodule pointer here and require this
repository's shared-consumer jobs to pass. Node tarballs and Python wheels are
installed into temporary consumer copies; Go consumers use temporary module
replacements. Package release workflows separately verify packed contents and
require a `v<package version>` tag. Go modules require a Go-compatible `v0.x.y`
or `v1.x.y` tag.

Run `node conformance/shared-packages/go.mjs` to check the pinned Go modules
with fresh build and lint caches. Add `--reuse-cache` to reproduce CI's use of
the Go build cache and a dedicated lint directory inside it. Both modes use a
new tracked copy of Gin, regenerate the lint configuration and run the full
`make check`. They share the Go module download cache.

### Reusable delivery automation

The portfolio owns reusable GitHub Actions workflows for behavior that should
not vary by framework:

- `reusable-container-verification.yml` builds the caller's production
  Dockerfile and runs its executable `.github/scripts/container-smoke.sh`.
- `reusable-security.yml` scans the caller's filesystem and Dockerfile and
  reviews dependency changes on pull requests.
- `reusable-container-release.yml` publishes semver-tagged images to GHCR with
  an SBOM and provenance only after the caller's verification job succeeds.

Calling repositories own their triggers, ecosystem dependency audit, and
framework-specific smoke script. Security checks run on every pull request and
main-branch push without path filters. They must pin portfolio workflows
to a full commit SHA. Updating or rolling back the policy is an explicit change
to that SHA; moving branch and tag references are not accepted.

Container publication and provenance use a separate write-capable workflow so
pull-request verification never receives registry or attestation permissions.
Release callers trigger only for `v*` tags, grant write permissions only to the
release job, and use the same immutable portfolio revision for verification and
publication. Rollback is an explicit change of that pinned revision.

All Active backend monoliths and the four server-rendered web templates use
the verification, security, and release contracts. Astro and Expo web use
verification and security only because their canonical AWS artifact is the
static `dist/` output. Expo native releases remain outside the container
workflow.

### AWS distribution baseline

[`terraform-template-baseline`](terraform-template-baseline) contains the
OpenTofu-compatible AWS reference for 11 of the 12 Active applications
(`angular-template-fullstack` is not in its catalog yet): nine
container-service consumers use ECS/Fargate, and Astro plus Expo web use private
S3/CloudFront static delivery. Its default plan creates zero AWS resources, its
consumer matrix is tested with a mocked provider, and the repository contains no
AWS credentials, remote state, or automated apply.

The baseline remains Incubating and must not be described as live distribution
until the owner-authorized, cost-bounded AWS matrix in
[`GOVERNANCE.md`](GOVERNANCE.md) is exercised and torn down successfully.

### Production operations baseline

[`observability-template-stack`](observability-template-stack) now provides two
explicit paths: the anonymous local learning stack and a compact operations
profile with password-protected Grafana on a loopback-only host surface. The
latter adds durable bounded Prometheus, Loki, Tempo, Grafana, and Alertmanager
storage; collector-side trace sampling; static HTTP/TLS probes; formal
container/static SLO rules; generated reliability dashboards; resource limits;
and an executable failure drill.

The profile is entirely open-source and runs locally without cloud credentials
or a hosted vendor. It is a single-node small-load baseline, not high
availability. Application target enrollment, real CDN access logs, notification
receivers, backups, and live cost review remain deployment-owned and are tracked
in [`GOVERNANCE.md`](GOVERNANCE.md).

---

## Requirements

- Git 2.31+
- The runtime and tooling required by the template you plan to use

---

## Quick Start

```bash
git clone --recurse-submodules --jobs 4 https://github.com/teo-garcia/templates.git
cd templates
git submodule status
```

If the repository was cloned without submodules:

```bash
git submodule update --init --recursive --jobs 4
```

Each directory is an independent repository. Before making changes inside one,
switch it from the pinned commit to its working branch:

```bash
cd next-template-fullstack
git switch main
```

After updating a child repository, commit and push there first. Then commit the
updated submodule pointer in this repository.

---

## Portfolio policy

Maintainers can find lifecycle, contracts, and current portfolio work in
[`GOVERNANCE.md`](GOVERNANCE.md).

---

## Repository Model

This is a portfolio repository, not a monorepo. Git submodules preserve each
template's independent history, releases, CI, issues, and versioning while this
repository records one reproducible portfolio snapshot.

---

## License

MIT

---

<div align="center">
  <sub>Built by <a href="https://github.com/teo-garcia">teo-garcia</a></sub>
</div>
