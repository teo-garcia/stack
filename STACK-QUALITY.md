# Stack quality review

**28 December 2026 · Hosted verification · No version tagged**

## Restore Mobile

[Expo #73](https://github.com/teo-garcia/expo-template-mobile/pull/73) restored SDK 55 at `8482525`. The merged tree matched reviewed commit `57649b3`. React Native styles and Expo Feather icons replaced the NativeWind and SVG tooling. Expo Doctor passed 20 checks, Jest passed 23 tests and the tooling suite passed three. The lockfile audit reported four moderate findings in glob and minimatch, with no high or critical findings. The [production image](https://github.com/teo-garcia/expo-template-mobile/actions/runs/52428645745) passed smoke and runtime scanning after upgrading Alpine packages.

[Android](https://github.com/teo-garcia/expo-template-mobile/actions/runs/52428645238/job/162182478689) took 17m22s. [iOS](https://github.com/teo-garcia/expo-template-mobile/actions/runs/52428645238/job/162191506972) took 25m54s on a fresh runner after XCTest lost the simulator during device setup. Both installed builds passed six startup health states, opened a missing deep link, resumed on that screen, returned home and recovered from a 503 on the next poll. Chromium checked both themes, the icon font and the health button’s expanded state. Signed builds and physical devices remain release checks.

[CI](https://github.com/teo-garcia/expo-template-mobile/actions/runs/52428645275) completed in 85 seconds on the restoration revision. [Expo #74](https://github.com/teo-garcia/expo-template-mobile/pull/74) narrows installed checks to native inputs and device tests, weekly runs and manual verification. The job definitions are unchanged. See the [mobile standard](STANDARDS.md#mobile).

## Starter promotion

All 30 PR workflows passed on the reviewed candidates below. Each starter ran CI, Security Scan and Docker Build. The [verification workflow](.github/workflows/reusable-container-verification.yml) scans the smoke-tested image for fixable HIGH and CRITICAL vulnerabilities. The separate tag job rebuilds the image. Check that digest before distributing a release. The earlier [runtime findings](#runtime-image-review) refer to older builds.

| Pull request | Reviewed head |
| --- | --- |
| [Gin #34](https://github.com/teo-garcia/gin-template-monolith/pull/34) | `03bba57` |
| [Spring Boot #21](https://github.com/teo-garcia/spring-template-monolith/pull/21) | `7c004ab` |
| [Django #41](https://github.com/teo-garcia/django-template-monolith/pull/41) | `3ce71d6` |
| [FastAPI #42](https://github.com/teo-garcia/fastapi-template-monolith/pull/42) | `5eb00ce` |
| [NestJS #71](https://github.com/teo-garcia/nest-template-monolith/pull/71) | `403d514` |
| [Next.js #119](https://github.com/teo-garcia/next-template-fullstack/pull/119) | `96fdfd7` |
| [React Router #73](https://github.com/teo-garcia/react-router-template-fullstack/pull/73) | `8ff695c` |
| [TanStack Start #51](https://github.com/teo-garcia/tanstack-template-fullstack/pull/51) | `49eaa99` |
| [Angular #30](https://github.com/teo-garcia/angular-template-fullstack/pull/30) | `c07b7e0` |
| [Astro #48](https://github.com/teo-garcia/astro-template-fullstack/pull/48) | `4463381` |

The two independent reviews covered the shared delivery changes and five backend checks. All 38 delivery references use `b826eaf`. The five monoliths use `3ed57d5` for conformance. NestJS now defaults its standalone image to production and checks that both documentation endpoints return 404. Next.js requires a rebase merge. Its resulting tree matched the reviewed revision.

Angular's [neutral comparison](https://github.com/teo-garcia/angular-template-fullstack/runs/161901946708) refers to the retired `trivy-docker` category. The active `trivy-dockerfile` and `trivy-fs` reports both returned zero findings. The runtime scan passed separately. No previous analyses were removed.

**Local adoption** · Fieldnotes uses Next.js and Gin with dedicated PostgreSQL and Redis. Chromium created, edited, filtered and resolved an issue, then verified persistence after reload. Both services logged the same request ID in Loki. Tempo returned a single trace with both services through OpenTelemetry. Prometheus scraped both apps and Grafana displayed both log entries for the saved ID. The monitoring configuration is a local copy. The archived repository and nine shared packages are unchanged.

## Swagger parity

Gin `8b4a0b3`, Spring Boot `d31128f`, Django `11c26f6`, FastAPI `b7037c2` and NestJS `ca19db1` serve Swagger UI locally. The original Gin viewer could not execute a request. Spring Boot wrapped the UI configuration in the API success envelope, leaving the page without a definition. The new [Chromium check](conformance/backend/swagger.mjs) caught both failures.

All five passed 19 HTTP checks each against isolated PostgreSQL and Redis. Chromium submitted the same example, fetched the saved ID and matched the documented whitespace-title error with outside requests blocked. With `DOCS_ENABLED=false`, documentation and schema routes returned 404 while liveness and task reads returned 200. The copied development examples leave documentation off in production Compose. FastAPI’s optional ReDoc page still uses a CDN.

The five pairs passed the four proxy and persistence checks plus Swagger on alternate ports while an existing pair stayed online. An older Next.js standalone build returned mismatched request IDs. Both Next.js pairs passed with a clean install of `c87a570` in development and after rebuilding standalone. The other pairs used existing frontend builds.

The five starter checks and ten Trivy filesystem and Dockerfile scans passed. NestJS passed 92 tests with 80.19% line coverage. The FastAPI shared consumer passed 76 tests with 90.86% coverage. Stack passed 75 tests, delivery and the pair matrix. The monoliths subsequently merged before [Stack PR #3](https://github.com/teo-garcia/stack/pull/3) started its browser checks against default branches.

## Web hosting cleanup

All five frontends passed `pnpm check` on `stack/portable-web`. Stack passed 73 tests, governance, delivery and the pair matrix check. Astro’s pre-push formatter passed with all 39 local hosting files unchanged. Next.js, TanStack Start and React Router drop provider-specific deployment files. React Router also removes the preset, hoisting settings and the scoped parser override. The historical dependency trials below refer to earlier branches.

The standalone React Router server returned all six security headers on a page, a built JavaScript asset, health, a missing page and a 503 from the unconfigured proxy. Its production build, 97 tests, six Chromium cases, three shared web checks, audit and Trivy filesystem and Dockerfile checks passed. Line coverage was 79.26%.

The Angular and NestJS launcher created and listed a task through the proxy, confirmed it persisted on the API and correlated a rejected request. The launcher stopped the services and kept the development volumes.

## Phase 5 ecosystem review

Local comparisons start at Stack `def7a6f`, Astro `06cc016` and the other nine [Phase 3 revisions](#review-branches). Keep each application independent. The [decision table](#choosing-an-opinionated-starting-point) covers all ten starters. The `stack/phase-5` branches cover Stack, NestJS `c4636df` and Angular `4a29f4c`. The other eight starters retain their implementations.

Independent standards and whole-goal reviews approved these local decisions. All 73 Stack tests, governance, delivery and the five-pair matrix check passed. All nine shared repositories were clean at their recorded revisions. This phase reran the two affected pairs. The other three pairs and the three shared consumer suites retain their earlier evidence. See [starter promotion](#starter-promotion) for the subsequent hosted checks. Version approval remains separate.

### NestJS validation

The unmodified [Nest validation pipe](https://docs.nestjs.com/techniques/validation) failed both original pipe tests. Grouped messages appear under `message`, and arrays no longer produce the required `body` error. Wrapping just the response still allowed a create or update with an unknown `prototype` field. Rejecting that field early hid other errors in the same request.

Keep the starter’s object check, transformation, whitelist and 422 envelope. Use Nest’s DTO classification and grouped error paths. The revised pipe matched the baseline in 42 task DTO cases, four nested cases and five primitive or repeated query cases. The shipped controllers use string parameters and ordinary DTOs. Check Nest’s default exclusions before adopting Date, Buffer or custom parameter decorators.

Keep explicit PATCH fields. `PartialType` with `skipNullProperties: false` inherited optional decorators and accepted null status and priority. Enabling the [Swagger CLI plugin](https://docs.nestjs.com/openapi/cli-plugin) added a JSON string response to the text metrics endpoint in the compiled document. Keep the current explicit metadata. [Terminus](https://docs.nestjs.com/recipes/terminus) would still require the Redis check and the public readiness mapping. The [throttler](https://docs.nestjs.com/security/rate-limiting) already handles the guard. Keep its ioredis storage for atomic counts and continued service during Redis outages. Revisit cache-manager when an application actually needs a cache.

On `c4636df`, the project check, production build, 41 unit tests, 47 end-to-end tests and all 21 backend checks passed, including PostgreSQL and Redis outages. Sorted OpenAPI output matched the original exactly. Line coverage moved from 306/417 (73.38%) to 288/399 (72.18%). The number of uncovered lines stayed at 111 as grouping moved to Nest. The four Next.js pair assertions passed against the compiled API and Next’s dev server. The audit and both Trivy checks passed.

### Frontend trials

**Angular** · In two HTTP unit tests, [Angular HTTP resources](https://angular.dev/guide/http/http-resource) cancelled a superseded task read, fetched the first page again when revisited and required an explicit reload after a health 503. Matching the existing cache, invalidation and retry behavior would require additional application code.

Follow the [stable Angular Query migration](https://tanstack.com/query/latest/docs/framework/angular/guides/migrating-from-experimental). Create a fresh client per render, remove manual task prefetch and transfer successful queries through Angular hydration. Exclude health from both transfer caches so the browser still checks it live.

Run each production task page three times against a local fixture. Require a server-rendered row and resolved health before launching Chromium. The experimental adapter reached the browser once and repeated the list request. Its second run showed pending health. The third also missed the row. All three stable runs rendered distinct data across requests, made zero browser list requests during hydration and checked health once in the browser. They also exercised cancellation, key reuse, read retry, draft recovery through 422 and 502, and list invalidation after 201. Keep this pilot separate from the stock starter.

Angular passed 41 tests with 84.46% line coverage, its production build, five Chromium smoke cases, all three shared web checks including telemetry, and the four pair assertions against the compiled Gin API. The dependency audit and both Trivy checks passed. Existing peer warnings and the loglevel CommonJS build warning remain. A new hydration test first exposed a missing browser API in the test environment. Both cache tests now select the server platform. The final coverage run leaves the browser devtools callback unexecuted. Baseline line coverage was 84.67%.

**React Router** · A production trial used a streaming loader, fetcher action and the existing upstream proxy with a local fixture. In Chromium at 360 pixels, 422 and 502 kept the draft. Retrying saved one row, revalidated once and survived reload. With a regular browser user agent and the list held open, identity encoding exposed the loading state. Under the existing Brotli compression, the fallback did not appear within five seconds. The route took 118 lines versus 83 in the earlier browser form. It also required extracting a shared response decoder and connecting the route to the existing forwarder. Keep route-owned reads as an option when a page needs server-rendered data.

### Other backend choices

- Django 6.1.4’s Redis cache checks existence and then increments. On isolated Redis 8, start at 2, set a 150 ms expiry and delay the result of the existence check by 350 ms. The built-in cache recreated the counter at 1 without expiry. The installed `django-redis` incremented to 3 atomically and the key expired. The forced delay tests expiry behavior. It cannot establish how often this occurs. Keep `django-ratelimit` for the shared counter and the response headers.
- Removing Spring Boot’s named Redis template changed string serialization to JDK serialization. A simple constructor substitution produced two candidates for injection by type in a Boot 4.1.1 context. Keep the current independent beans. Review the existing rate limiter’s separate window reset and increment under concurrency before any limiter change. This is a source observation, with no measured incident.
- With the real FastAPI task router, a stub service, an in-memory SlowAPI counter and a limit of two, 0.136.3 returned 200, 200, 429. Both 0.137.0 and 0.143.5 returned three successes without `X-RateLimit-Remaining`. Keep the supported range and mounted-route test.

## Phase 4 alignment

Local work starts at Stack `2b71fe0` and the [ten Phase 3 revisions](#review-branches). Only Stack and Astro need source changes. The web forms were adoption exercises in temporary copies. The five monoliths still pin the earlier conformance action at `ada888b`. Publish the reviewed Stack revision containing `8fc49b2` before updating those pins. Keep hosted verification and release approval separate.

### Rejected updates and recovery

The previous suite accepted a server that saved a valid priority while rejecting a blank title. The new fixture failed against the original checks and passed with the [updated contract](conformance/backend/behavior.mjs). Read the persisted task before the first PATCH and after each of five rejections, comparing all seven fields including timestamps. Two GETs avoid differences between generated and database timestamp precision. The mixed request exercises partial writes alongside the four existing invalid requests.

Each independent archive ran its production application entrypoint locally against dedicated PostgreSQL 18 and Redis 8 containers. Use Gunicorn with the ASGI worker for both Python apps, the compiled Node entrypoint, the Go binary and the Spring Boot jar. Set the CI flags for documentation, CORS and trusted proxy checks. The first NestJS run omitted the docs and CORS flags and failed those checks. The corrected run and the other four passed all 19 checks each. The optional dependency outage checks were outside this run.

| Application | Migrations applied twice | SIGTERM on source / restore (seconds) | Exit |
| --- | --- | ---: | ---: |
| NestJS | Prisma migrate deploy | 0.032 / 0.018 | SIGTERM |
| FastAPI | Alembic upgrade head | 0.341 / 0.381 | 0 |
| Django | Django migrate | 0.344 / 0.349 | 0 |
| Gin | migrate up | 0.004 / 0.004 | 0 |
| Spring Boot | Flyway migrate | 0.068 / 0.068 | 143 |

For each app, create and read a known task, take a PostgreSQL custom-format dump, then create a second task. Send SIGTERM, restore into a new empty database and restart against that database. All five returned the identical first task and 404 for the later ID. Both stops for each app closed the listener and left zero database sessions within the 30-second test bound. These observations cover idle shutdown and same-version restore. They do not establish in-flight draining or compatibility with a future release.

### Browser adoption

At 360 pixels wide, drive the form by keyboard in Chromium. Observe loading, an empty list and an error, submit an invalid title, then correct the field. Stop the actual API before the next submit. Confirm the draft survives the proxy failure, restart the same service and retry once. Verify the task after a full reload and confirm exactly one row through the API. Each sequence returned 422, 502 and 201 in order. This exercises an outage before acceptance. A connection lost after commit would require separate duplicate protection.

| Adopted frontend | API | Existing tools used |
| --- | --- | --- |
| Next.js | NestJS | Typed hooks and standalone server |
| React Router | FastAPI | Typed hooks and route action |
| Angular | Gin | Reactive forms and typed task service |
| TanStack Start | Spring Boot | Native form and typed query and mutation hooks |

With no configured API, all four returned 200 at home and 503 at the proxy. All four returned 404 for unknown pages. Angular and TanStack used controlled list failures for their query retry checks. The write failures used real service stops in all four. The Next.js rehearsal used its Webpack build and a cached Geist font after the offline Turbopack font load failed. No bundler or font settings changed in the starter.

### Static Astro output

With JavaScript disabled at 320 pixels, the production export rendered a theme button that could not respond and a health indicator stuck on `CHECKING`. The new Playwright test failed on that button before the fix. Keep the main content in Astro and use one React island with a shared query client for the two widgets. Preserve the inline theme initializer and wait for hydration before showing the controls. The icon-only home page now has a screen-reader heading.

Astro `06cc016` passed its project check, 12 tests with 52.34% line coverage, build and both shared health checks. All six browser cases passed on dev and preview, including keyboard return from 404 without JavaScript. The local smoke suite remains separate from hosted web conformance. Preview also served CSS, health and the sitemap at the configured origin. A saved dark preference took effect with external scripts held back. Once released, the keyboard toggle changed the theme and the health check resolved. Trivy passed the filesystem and Dockerfile checks at high and critical. The pnpm audit still reported three moderate advisories.

All 73 Stack tests, governance, delivery and the five-pair matrix check passed. All nine shared packages matched their recorded revisions. Independent standards and whole-goal reviews cleared the local changes. No new dependencies, CI jobs or support commitments were added. The five full integration pairs and three package consumer suites were not rerun in Phase 4. Their earlier results cover the recorded revisions. These browser rehearsals and direct API checks are separate evidence.

## Phase 3 simplification

### Maintenance baseline

Use the [ten starter revisions](#candidate-revisions) and the [30 linked runs](#independent-starter-checks). For each revision, list Actions runs by head SHA and fetch the jobs and steps for CI, Docker Build and Security Scan. Sum completed job durations excluding skipped jobs. Setup includes runner preparation, service initialization, checkout, toolchains, dependencies, browser installation and explicit environment or client generation. Exclude cleanup. The numbers measure occupied runner time across parallel jobs, so they differ from elapsed wall time and billing.

| Workflow | Runner seconds | Setup seconds | Workflow retries |
| --- | ---: | ---: | ---: |
| CI | 1,069 | 376 | 0 |
| Docker Build | 816 | 110 | 0 |
| Security Scan | 629 | 156 | 0 |
| Total | 2,514 | 642 | 0 |

All 30 completed on attempt one. The 41.90 runner-minutes include 10.70 minutes of named setup. There was only one run of each workflow per revision. Individual download retries are outside this count. Keep the [Gin, NestJS and Angular measurements](#timing-and-ci-scope) as baselines. Changes in hosted cost require a matched comparison.

### Starter checkout

Stack’s delivery and five pair jobs inspect current files. Fresh starter clones under GitHub Actions now use `git clone --depth=1`. Local clones keep full history. Existing directories are still checked before starting any clone. The separate Stack checkout that compares a PR with its parent keeps depth two.

To reproduce locally, make a single-branch bare mirror of each recorded main without tags. Redirect the ten clone URLs to those mirrors with Git’s `url.<base>.insteadOf` using file transport. Run `node scripts/checkout.mjs --all` in a fresh directory for each sample with Node 24.18.0 and Git 2.56.1. Compare full and shallow in alternating order, reversing the second pair. Check all ten heads and clean trees after every run. Sum file sizes under each clone’s `.git/objects`.

| Ten fresh starters | Run 1 | Run 2 | Run 3 | Git objects per run |
| --- | ---: | ---: | ---: | ---: |
| Full history | 11.513 s | 9.612 s | 12.864 s | 9.65–9.72 MB |
| Depth one | 5.493 s | 5.787 s | 4.200 s | 1.46 MB |

The median fell from 11.513 to 5.493 seconds locally during other work. Object storage fell by about 85%. The fixture caught a full clone on Actions before the change and passed afterward, including a second invocation with a local edit. The shared consumer jobs already used shallow clones.

### Frontend feedback

In all five web jobs, run lint, types and formatting before provisioning Chromium. The five original browser steps took 106 runner-seconds in total (14–27 seconds each). Successful jobs still install Chromium before coverage. A static failure now skips that step.

On macOS arm64 with Node 24.18.0, run the three checks in each fresh candidate with the browser path set to an empty location, then use the cached Chromium installer and run coverage. All five passed, including 235 tests across Angular (40), Astro (12), Next.js (37), React Router (97) and TanStack Start (49). Linux system dependency setup remains a hosted check.

For time to first actionable failure, add `export const broken = ;` to a disposable Angular copy at `src/phase3-invalid.ts`. After dependency setup, time the original and revised step order until ESLint prints the file and parsing error. Alternate the order as for checkout. Every run produced the same diagnostic and exit 1. The first series during browser cache recovery varied from 3.44 to 44.38 seconds. A repeat with the cache restored measured 6.869, 5.638 and 4.948 seconds before, versus 6.343, 6.227 and 4.094 after. Skipping 0.733–0.786 seconds of browser setup was repeatable. End-to-end feedback time did not improve consistently.

### Dependency audits

The six original Node audit jobs spent 44 runner-seconds installing dependencies. Their audit steps now follow `pnpm install --frozen-lockfile --lockfile-only --ignore-scripts` without a store cache. This checks consistency without installing packages. Regular CI retains the full frozen install, tarball checks and configured lifecycle scripts. Scheduled audits no longer exercise those installs.

- Use pnpm 11.25.0 for Angular and 11.29.1 for the other five. All six frozen offline installs from warm stores passed on the first try with zero manual dependency fixes. Existing overrides still need maintenance. The earlier NestJS and React Router follow-ups were deliberate changes, including one extra scoped override (53 entries across the six original workspaces, 54 now).
- In six independent lockfile checks, valid inputs stayed byte-identical and no dependency tree was created. Removing the lockfile or changing a manifest dependency failed in all 12 negative cases. Installed and lockfile-only audits matched on text, JSON and exit status at the unchanged high threshold. Both detected the same three Astro advisories and exited 1 at moderate in a separate control.
- For a paired setup comparison, copy the same React Router manifest, workspace file and lockfile into fresh directories. Run `pnpm install --offline --frozen-lockfile --ignore-scripts` with a warm store, alternating with the same command plus `--lockfile-only`. Full setup took 7.258, 11.229 and 7.470 seconds. Lockfile validation took 0.502, 0.566 and 0.525 seconds. The median fell from 7.470 to 0.525 seconds for this step alone. Cold validation can still contact the registry and took 5.10–11.20 seconds across six single observations.

### Review branches

The linked commits are the starter heads on `stack/phase-3`. Times refer to the **original main** workflows above. Candidate CI and matched hosted measurements are pending.

| Starter | Review commit | Baseline runner seconds | Baseline setup seconds |
| --- | --- | ---: | ---: |
| Next.js | [33411d6c](https://github.com/teo-garcia/next-template-fullstack/commit/33411d6c7fcd323c348092043531defd472a8c25) | 204 | 74 |
| React Router | [e5fd3c63](https://github.com/teo-garcia/react-router-template-fullstack/commit/e5fd3c63ca958cb6b7028990cb9d326e67ed2ceb) | 174 | 60 |
| TanStack Start | [f6ce721c](https://github.com/teo-garcia/tanstack-template-fullstack/commit/f6ce721c52185c894df95068a52677187a9c3f54) | 206 | 80 |
| Angular | [d0c7b9ad](https://github.com/teo-garcia/angular-template-fullstack/commit/d0c7b9ad4f83b0214da4a7801f2dfb603cd98b34) | 314 | 72 |
| Astro | [a946fcce](https://github.com/teo-garcia/astro-template-fullstack/commit/a946fcce0efead0352ef3e0a130fa1a15d274c2f) | 297 | 69 |
| NestJS | [069f7894](https://github.com/teo-garcia/nest-template-monolith/commit/069f7894c2d44bedc55aae2e11ee67afbe5a742c) | 350 | 87 |
| FastAPI | [c66696a6](https://github.com/teo-garcia/fastapi-template-monolith/commit/c66696a65fc280bdda3f239af332475fb8863ee6) | 158 | 51 |
| Django | [76d869c3](https://github.com/teo-garcia/django-template-monolith/commit/76d869c396d1a7684600b894f927509e590761e6) | 160 | 52 |
| Gin | [64ccb432](https://github.com/teo-garcia/gin-template-monolith/commit/64ccb43284028b57fd04a6258f34df171db4c56a) | 466 | 47 |
| Spring Boot | [28a84e56](https://github.com/teo-garcia/spring-template-monolith/commit/28a84e5691a315ecbea843af4f51ce193a10756f) | 185 | 50 |

The original changes, seven runtime patches and three other follow-ups match the archived trees at their respective commits. The subsequent starter diffs are limited to the workflows above. Stack’s 72 tests, governance, delivery and five-pair matrix checks passed. The five connected pair results and three shared consumer suite results come from prior runs. They were not rerun for this CI change. The nine shared package revisions remain unchanged.

A fresh local checkout with Git URLs redirected to the ten review branches produced ten clean, single-commit clones at the expected revisions and passed delivery checks. Hosted Stack jobs still clone the starters’ default branches. Verify the selected revisions explicitly before promotion.

Astro’s first pre-push check included 35 untracked generated files under `.vercel/output/`. The same commit passed its normal hook and pushed from a clean checkout. The existing files were left untouched. Independent workflow and whole-goal reviews cleared the branch handoff. Release approval remains pending.

## Phase 2 stabilization

**28 December 2026 · Local follow-up.** The original ten patches applied to clean archives of their recorded revisions. All 926 candidate files matched their checkout contents and executable bits. An independent refresh matched all ten GitHub main revisions and the 30 successful baseline runs again. No candidate CI was triggered. Both release inventories still end at v0.2.0 and neither Next.js tag includes `e69b6fa`. The image checks ran on an isolated 6 GiB Linux arm64 VM.

**Local handoff** · All 72 Stack tests, governance, delivery, the five-pair matrix and internal documentation links passed. Separate standards and cost review accepted the stylesheet test in the existing smoke script. The independent whole-goal reviewer approved the local handoff after checking the original inventory, all 23 image reports, five pair logs and the archive. Keep the ten original patches, seven runtime patches, two lockfile follow-ups and one stylesheet patch independently reviewable. The dated verification archive remains local. See the [checkpoint](docs/maintenance.md) for outstanding approvals and release conditions.

**23 December 2026 · Local verification.** All ten [candidate patches](#candidate-revisions) still match their archived diffs byte for byte. Each checkout matched the archived sources and executable bits. The nine catalog packages were clean. All 72 Stack tests passed, along with governance, delivery, the five-pair matrix and documentation link checks. The independent whole-goal reviewer approved this handoff and kept promotion on hold. All ten public main revisions matched the recorded bases and all 30 [baseline workflows](#independent-starter-checks) passed for those exact revisions. These checks exclude the uncommitted patches. No hosted reruns were requested.

- **Upgrade** · Next.js and NestJS still end at v0.2.0 (`45f75ca` and `f4dd42f`). Next.js main includes `e69b6fa` and that tag does not. Retain the [local recovery result](#local-candidate-upgrade-and-recovery) and repeat with eligible tags.
- **Django** · The installed Ruff, mypy and pytest presets matched the three checkout files byte for byte. Ruff extends the installed preset. A temporary comparison detected each deliberately changed setting independently (mypy Python target and strictness, pytest async mode, discovery path and strict markers). No Django drift found. The shared consumer still exercises FastAPI.
- **Go** · The pinned golangci-lint 2.15.0 warned about `extra-rules`. On Gin, `fmt --diff` returned no changes with the original config or a temporary copy setting both `extra.group-params` and `extra.clothe-returns` to true. The warning disappeared only with the copy. Keep the shared release separate and test other supported linter versions before adopting it.

### Dependency trials

**28 December refresh** · Reapplied the original patches and each separate dependency patch, then audited their lockfiles with pnpm 11.29.1 and an isolated configuration. The six originals reproduced the findings below. Angular, Next.js and TanStack Start reported none. Both follow-ups still reported zero advisories. Angular uses 11.25.0 for its own build. The latest compatible Astro 7.5.3 still resolves SVGO 4.1.0 with css-what 7. The Vercel preset 1.3.12 still resolves static-config 3.4.9 with AJV 8.6.3. The tested override applies only to static-config 3.4.5.

Pinned pnpm 11.29.1 reproduced the three affected projects’ audits. Nest CLI 12.1.0 cleared the 24-hour delay on 23 December at 13:11 UTC. The CLI trial removed the low finding. The coordinated OpenTelemetry trial removed the three moderate findings. Each passed a frozen install, Prisma generation, 38 unit tests and a production build. The CLI-only trial also passed 84 tests with 73.38% lines.

The combined follow-up (`fb09c3178303`, a separate patch over the NestJS candidate) changes only the manifest and lockfile. It moves auto-instrumentations to 0.85.0, instrumentation, OTLP exporter and SDK to 0.303.0 and resources to 3.2.0. The full audit returned zero advisories. The clean install, project check, build, 84 tests at 73.38% lines and loopback collection of manual and automated HTTP spans at shutdown passed. The existing eslint-plugin-import peer warning was identical. Original release approval applies to the original lockfile only.

The combined patch reapplied byte for byte to both tested files. After migration on isolated PostgreSQL with Redis, the compiled NestJS app and Next.js default development server passed all four Stack pair checks. A second task rejected a blank title, a null title, an invalid status and an unknown field with 422. A read after each PATCH matched the entire original task. An earlier harness using Webpack and linked modules failed with a frontend telemetry compilation error before reaching NestJS. The passing run used a local copy of the dependencies and Turbopack.

Astro’s three moderate findings remain behind SVGO’s dependency on css-what 7. Leave that major update upstream. No exclusions were added.

The original React Router candidate has one moderate advisory. A separate patch (`d065a995026e`) restricts the AJV 8.20.0 override to `@vercel/static-config@3.4.5`. The version was already in the lockfile. The frozen install, full audit with zero findings, `pnpm check`, coverage (97 tests, 79.26% lines) and regular production build passed with Node 24.18.0 and pnpm 11.29.1. The first sandbox run denied test listeners. The full rerun with loopback and Chromium passed. With no API configured, the production server returned 200 for health and home, a content security policy on home, 404 for an unknown route and 503 for the task proxy.

For both lockfiles, run `VERCEL=1 pnpm build` from the same path. Compare `.vercel/react-router-build-result.json` on the stock project and again after adding `export const config = { runtime: 'nodejs', maxDuration: 23 }` to the index route in a disposable copy. Both comparisons were byte-identical and the fixture retained 23. Both builds rejected `maxDuration: false` with the same validation error. The independent reviewer verified these comparisons, patch contents and applicability. Keep this follow-up separate. The dependency-only trial did not cover deployment or a connected production image. See the [combined runtime checks](#runtime-image-review) for the separate image experiment. Remove or reassess the override when the parser version changes.

### Timing and CI scope

Three new macOS runs used separate clean Angular candidate copies, the same installed modules, an empty CLI cache per copy and the standard development server on loopback. Each response had to return 200 with the home component and prerender marker. Listener times were 25.238, 12.192 and 9.354 seconds. First requests then took 32.025, 28.881 and 33.622 seconds. Second requests took 15, 15 and 20 ms. Keep the existing [6 GiB VM guidance](#performance-investigation). These host trials include concurrent work and cannot be compared directly with the VM to claim a speedup.

| Local trial | Run 1 | Run 2 | Run 3 | Conditions |
| --- | ---: | ---: | ---: | --- |
| Angular `ng test --coverage` | 45.08 s | 35.08 s | 34.77 s | Fresh working directory per run. All three reported 84.67% lines. |
| Gin `make check` | 78.52 s | 31.24 s | 24.13 s | Go 1.27.5, database unreachable by design. First pass installed the pinned linter. Repeats retained caches. Each covered 602 of 855 statements. |

The independent CI review found 105 Gin, 418 NestJS and 102 Angular runs, each on a distinct revision within its repository, all on attempt one. The latest two main pushes per starter used `ubuntu-latest` with the same timed commands and dependencies. The diffs touched the README, Renovate and workflows. The CI change renamed the conformance action’s repository at the same action SHA. The README still enters the NestJS Docker context.

| Longest step in both runs | 22 December · step / job | 23 December · step / job |
| --- | ---: | ---: |
| Gin check without database access | [148 / 250 s](https://github.com/teo-garcia/gin-template-monolith/actions/runs/51092228899/job/157764989529) | [146 / 245 s](https://github.com/teo-garcia/gin-template-monolith/actions/runs/51224286405/job/158221633066) |
| NestJS migration image | [63 / 157 s](https://github.com/teo-garcia/nest-template-monolith/actions/runs/51083195206/job/157733437160) | [81 / 184 s](https://github.com/teo-garcia/nest-template-monolith/actions/runs/51224128867/job/158221107360) |
| Angular coverage | [33 / 109 s](https://github.com/teo-garcia/angular-template-fullstack/actions/runs/51091653547/job/157762986967) | [47 / 150 s](https://github.com/teo-garcia/angular-template-fullstack/actions/runs/51224180725/job/158221276067) |

Subtract the start from the completion timestamp for each job and step. These observations identify where to measure next. They cannot establish a regression or savings across different revisions, machines and cache states. Keep the gates. The NestJS migration target was the longest step in both hosted runs.

**28 December migration measurements** · On a dedicated 3 CPU, 6 GiB arm64 VM, build the original NestJS Dockerfile with BuildKit 0.35.2 and target `migration`. Stream the Docker output into Docker 27.4.0. Measure elapsed wall time from build start through image load. Repeat three times with an empty builder cache and once immediately after each build with the cache retained. Keep the daemon’s existing image store. Use the same Node base digest and candidate for all runs.

| Run | Cold total | Cold export | Warm total | Warm export | Matching image ID prefix |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 | 92.248 s | 27.4 s | 2.411 s | 1.7 s | `8d6d7eb5ab58` |
| 2 | 83.401 s | 28.9 s | 2.612 s | 1.8 s | `55e794013421` |
| 3 | 82.788 s | 27.8 s | 2.704 s | 1.5 s | `26a4fb0421b1` |

Export is included in each total. All cold builds reported zero cached steps. All warm builds reported eight. An initial registry HTTP 502 before base resolution was retried and excluded. These numbers describe immediate local reuse. Check actual cache hits on hosted jobs before changing CI. Keep the migration and coverage gates.

### Runtime image review

The security workflow checks the filesystem and Dockerfile. Production startup checks do not inventory installed packages. The 23 December image review covered six builds before the isolated VM ran out of disk headroom. The 28 December review used an isolated builder.

**28 December results** · All ten original images built and passed their existing container smoke scripts. Each row below counts package and advisory combinations. The two Python images each had 53 Debian rows covering 16 distinct advisories without a listed fix. No critical findings lacked a fix. Keep monitoring rebuilt bases. No scanner ignores were added.

| Starter | Original image | High with fix | Critical with fix | High without fix | Runtime trial |
| --- | --- | ---: | ---: | ---: | --- |
| Spring Boot | `56528ea076ed` | 42 | 6 | 0 | `cfdfaba2b016` |
| Gin | `df18c0991612` | 13 | 0 | 0 | `1ed552571891` |
| NestJS | `2b5a89522d2b` | 25 | 0 | 1 | `9e19f9e965e9` |
| Next.js | `24d24750d84c` | 25 | 0 | 1 | `65e92108296c` |
| React Router | `ef9861334e1d` | 25 | 0 | 1 | `f2f01685abfe` |
| TanStack Start | `aea945ecf72c` | 25 | 0 | 1 | `9dd819a285c2` |
| Angular | `b72267722b3a` | 25 | 0 | 1 | `74f2660f576e` |
| FastAPI | `5c1bf51483e0` | 0 | 0 | 53 | — |
| Django | `7adfe38441e9` | 0 | 0 | 53 | — |
| Astro | `017597c3d0e5` | 0 | 0 | 0 | — |

The combined NestJS (`0aa6cf53bbd6`) and React Router (`69ffef11b3d6`) trials each include their respective dependency and runtime patches. Both passed their own smoke scripts and had no high or critical findings. The NestJS migration image (`729b2e0fcbd0`) is a separate build target outside the production scan totals.

**TanStack Start** · Both the original and runtime-only images returned 200 for home but linked to `/assets/globals-B3w2jliH.css` (404). Both shipped `globals-DDcHHYo1.css` instead. Their JavaScript URLs returned 200. The native smoke checks health only. The separate patch imports the global stylesheet directly so the route manifest supplies the link. It extends the existing container smoke script to require the linked local CSS to resolve with a CSS content type. The new check failed with 404 on both original and runtime-only images. The trial used a frozen offline install with pnpm 11.29.1. After sorting imports, the project check passed lint, types, formatting and all 49 tests. ShellCheck passed.

The final stylesheet-only build (`4ce070166b68`) passed the updated smoke and retained all 26 original high rows. The combined stylesheet and runtime build (`8c6b3c458c19`) passed the same check and had zero high or critical rows. Both served the linked CSS and all linked scripts with 200. The combined image was already serving on loopback when Playwright ran with `BASE_URL=http://127.0.0.1:3000`. All five Chromium tests passed, including light and dark accessibility checks on home and 404.

The original production images for all five Node runtimes had the same pattern. Three fixable high rows came from BusyBox, its shell and SSL client. Another 22 came from tar 7.5.22 bundled with npm, outside the application lockfile. An additional high finding for promzard had no listed fix. The trial upgraded Alpine and removed npm and npx from the final running filesystem. It leaves build tools and the NestJS migration target in place. Base layers still contain the bundled files. All five production commands start Node directly. A downstream command that invokes npm or npx in the production container would need to change. Review this before adoption.

Gin’s trial upgraded Alpine before installing its runtime tools. Spring Boot’s original critical rows came from Brotli (one) and embedded Tomcat (five). Its separate trial upgrades Alpine, holds Spring Boot at 4.1.1 and temporarily sets the managed versions of Tomcat to 11.0.30 and Jackson to 2.21.9 and 3.1.9. The packaged JAR contained those versions. `make check` with Java 25 passed all 24 tests with 75.77% line coverage. Reassess all three overrides on the next parent update.

All seven runtime trials passed their starter’s container smoke script and had no high or critical findings in the scanned filesystem. The Spring Boot, Gin and NestJS trials also passed live and ready checks, task creation, listing, readback and deletion with isolated PostgreSQL and Redis. Each rejected an invalid PATCH and returned the unchanged task. The Spring Boot API smoke used the migration SQL directly.

**Connected production checks** · Use fresh PostgreSQL 18 and Redis 8 instances per pair. Run the starter migration twice, wait for backend readiness and frontend health, fetch home and a nonempty same-origin CSS or JavaScript asset, then call the four [pair checks](scripts/pair-check.mjs) with the two production URLs. These exercise task creation, listing, a direct read and correlated rejection through the proxy. Set Angular’s allowed hosts to the internal frontend alias and resolve relative asset URLs against the home URL. The Spring Boot pair uses `mvn -q -o flyway:migrate` from the builder with the cached dependencies and checks for two successful Flyway history rows. No ports are exposed by these pair runs.

All five passed, including two migration runs each. Angular and Gin used their runtime patches. Next.js with its runtime patch passed against both original Django and the combined NestJS trial. The combined React Router trial passed against original FastAPI. The final combined TanStack Start build passed against the Spring Boot trial with both migrations recorded in Flyway history. The earlier TanStack run had stopped at the stylesheet assertion before the task checks.

The image counts use Trivy 0.70.0 with the 28 December 07:15 UTC vulnerability database and 01:05 UTC Java database. Image values are config ID prefixes. Match the image config ID in the build log to the Docker inspection and report. A finding does not establish exploitability. A zero count does not imply an absence of vulnerabilities.

The Dockerfiles were built from clean candidate copies on Linux arm64 with BuildKit 0.35.2. The worker mounted the required CA bundle read-only for TLS verification. Empty mount points can remain in the local images, so record these as local verification artifacts only. No changes to the shared Docker daemon or repository trust stores were required.

To reproduce, start in a clean copy at the recorded revision with its patch applied. Use a local Docker builder and prepopulate the Trivy cache with the comparison database. Use the stock build and the same Trivy version and database for comparisons. Record base digests, scan time, database timestamp and image ID. A changed base or database can change results.

```sh
set -e
out=$(mktemp -d)
docker build -f docker/Dockerfile --iidfile "$out/id" .
id=$(docker image inspect --format '{{.Id}}' "$(cat "$out/id")")
docker image save -o "$out/image.tar" "$id"
trivy image --input "$out/image.tar" --cache-backend memory --offline-scan --skip-db-update --scanners vuln --format json > "$out/report.json"
jq -e --arg id "$id" '.Metadata.ImageID == $id and (.Results | length > 0)' "$out/report.json"
jq -r '.Results[].Vulnerabilities[]? | select((.Severity == "HIGH" or .Severity == "CRITICAL") and (.FixedVersion | length > 0)) | [.PkgName, .InstalledVersion, .FixedVersion, .VulnerabilityID] | @tsv' "$out/report.json"
```

## Earlier release review · 23 December 2026

See the [independent PR descriptions and release notes](RELEASE-NOTES.md). The release pass starts from the local changes recorded below. A separate inventory matched all ten base revisions and patches, including the final Angular README, and all nine clean package revisions. Current integration results appear below the revision table. Earlier results are preserved separately. Astro’s existing untracked `.vercel/` output stays outside the candidates.

Independent reviews covered all ten starter diffs. The five backend patches passed whitespace checks. Angular’s server helper reads the public URL, but the sample home only uses the title. The corrected documentation and environment example passed an independent review. All five frontends derive the public URL from a numeric port. Putting a host address in that value alone generates an invalid URL. The READMEs now show the required explicit URL for loopback bindings. The implementer checked 23 Compose cases. An independent reviewer verified all five examples against both the old and new environment samples. Each bound 127.0.0.1:3100 to port 3000 and supplied a valid public URL.

An independent Django check with `SECURE_SSL_REDIRECT=false` emitted W008 and exited 0. The previous CI workflow skipped deployment checks. The Make target now fails on deployment warnings and CI runs it with the ordinary system check. Synthetic defaults apply when deployment values are unset. Export actual production settings for promotion. The independent retest accepted safe settings and rejected disabled redirects, disabled HSTS, insecure CSRF cookies, debug mode, weak or blank keys and malformed HSTS. The frozen check passed Ruff, mypy and 66 tests. Trivy identified the lockfile and Dockerfile with zero findings at the policy threshold. The coverage floor remains 80%.

The old development key passed Django’s length and complexity checks. The example and fallback now use Django’s `django-insecure-` prefix. The synthetic check and a generated replacement passed, while explicitly exporting the new example triggered W009. Older copied keys must be replaced manually. An independent retest confirmed that the previous example still passes and needs manual rotation. The final pair passed again. The frozen check and separate coverage run each passed all 66 tests, with 93.62% coverage.

The original NestJS, Spring Boot and Gin builds required an isolated builder with a trusted CA bundle. TLS verification remained enabled and the Dockerfiles and base references were unchanged.

| Production Dockerfile | Local image ID prefix | Release check |
| --- | --- | --- |
| Gin | `3039e3fa0357` | Stock build passed in the isolated VM, including the Dockerfile frontend, Alpine packages, Go modules and all three binaries. Runtime and migration checks passed. |
| Spring Boot | `4ce6bd08a2e6` | Stock Maven and JRE digests, dependencies, package and Alpine runtime passed. The first source transfer included macOS metadata files that broke Checkstyle. A clean transfer verified the file count and every source checksum before the successful build. Runtime passed. |
| FastAPI | `6133566f2ac0` | Stock build and runtime passed. |
| NestJS | `2f03e2e2a4d6` | Stock app and migration (`b54f804ed74a`) images built. Prisma generation and the app runtime check passed. |
| Django | `fe6d01982d7a` | Stock build, HTTP liveness and two migration runs passed. The second found no pending migrations. |
| Next.js | `7c9fcf3cc459` | Stock build, home, health and missing page passed. |
| React Router | `627832515088` | Stock build, home, health and missing page passed. |
| TanStack Start | `788b4751c6f1` | Stock build, home, health and missing page passed. |
| Angular | `29811e2ba5a2` | Stock build, home, JSON health and missing page passed. The separate development image is `3973cca5d361`. |
| Astro before correction | `16b676c410c6` | The built image returned 200 for home and health and 404 for the missing page. All six configured headers were absent. The health response had an empty content type. |
| Astro final | `ee4890f672f5` default, `a12d705c552c` custom | Both production builds passed the stronger container smoke test and offline image scans. The original image failed on the missing CSP. |

The Next.js, React Router and TanStack Start image checks preceded the README-only loopback update. The application and container sources are identical. The earlier five-pair and three-consumer results remain separately identified below.

### Astro production delivery

The image now uses nginx as a non-root static server. It ships the built site and derives its headers from the existing TypeScript definitions. Astro preview stays local. The production smoke test checks the home page, a favicon, the JSON health file and a custom 404. Independent review matched all six header values on the page, health response, sitemap and 404. A build with `PUBLIC_SITE_URL=https://example.org` produced matching canonical, Open Graph and sitemap URLs.

An isolated frozen install, project check, logging guard, 12 unit tests, five browser tests and 51.53% line coverage passed. The original Trivy bind mount was empty. A rerun on a Docker-visible source copy explicitly identified both `pnpm-lock.yaml` and `docker/Dockerfile` and reported zero findings at the configured threshold.

An additional offline Trivy scan of the cached nginx 1.31.8 Alpine base (`ef9a6e2b45c2`) reported one critical and 29 high package findings with available fixes. The configured filesystem and Dockerfile checks do not inspect these runtime packages. The reviewer also observed a version in the Server header. The official slim base still reported nine high findings. Applying Alpine package updates at build time resolved those findings. The final runtime uses `nginx:1.31-alpine-slim` and disables server version output.

The independent standards reviewer cleared both final Astro images, matching their source checksums, response headers and exact Trivy image IDs. Trivy 0.70.0 with the vulnerability database updated 23 December at 01:45 UTC scanned 21 Alpine 3.24.4 packages per image and reported no vulnerable packages. The default and custom builds passed smoke, returned all six security headers and omitted the server version. The configured lockfile and Dockerfile scans passed again. Repeat image scans before promotion because cached layers and future base tags can change the result. The other starters retained their established security checks. This extra runtime package scan covered the newly introduced Astro runtime.

### Dependencies and tooling

A fresh six-project pnpm audit found no high or critical advisory. The audit used pnpm 11.13.1 with package manager switching disabled for inspection. Normal builds use project pins. Track these below-threshold findings without scanner exclusions.

- React Router has one moderate [AJV advisory](https://github.com/advisories/GHSA-2g4f-4pwh-qvx6) via the Vercel configuration parser. It pins 8.6.3 and the inspected path does not enable `$data`.
- Astro has three moderate css-what findings via SVGO ([one](https://github.com/advisories/GHSA-4x64-245j-54h4), [two](https://github.com/advisories/GHSA-2xp8-p559-r942), [three](https://github.com/advisories/GHSA-9j36-46c5-8qff)). The fixed major is outside the current range. The static image ships generated assets without the Node toolchain.
- NestJS has three moderate glob and minimatch findings through the OpenTelemetry GCP detector ([one](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [two](https://github.com/advisories/GHSA-g3hv-75wg-m249), [three](https://github.com/advisories/GHSA-c859-jr93-m5j4)). The inspected default path does not select this detector or accept user globs. The [later dependency trials](#dependency-trials) also address the low [CLI advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w).

Keep the native Django deployment check, Angular CLI, framework route conventions and the existing CI checks. Use nginx for the static site because [Astro preview](https://docs.astro.build/en/reference/cli-reference/#astro-preview) is intended for local preview. No new framework, support policy, major dependency override or security exception is needed for these fixes.

### Candidate revisions

Each entry identifies a separate repository. The patch is the first 12 characters of SHA-256 over `git diff --binary HEAD`. For Astro, append the binary diffs against `/dev/null` for `docker/nginx.conf` and `docker/write-security-headers.mjs` in that order. Never include the existing `.vercel/` directory.

| Repository | Base | Patch |
| --- | --- | --- |
| `angular-template-fullstack` | `958a9b5` | `2f572bdbeeb3` |
| `astro-template-fullstack` | `465643a` | `22e8468dfd53` |
| `next-template-fullstack` | `4999ac9` | `c291c558af57` |
| `react-router-template-fullstack` | `e0d2c3b` | `31ad6860c854` |
| `tanstack-template-fullstack` | `b651a4f` | `bed050662b17` |
| `django-template-monolith` | `a4a07c3` | `112b987084be` |
| `fastapi-template-monolith` | `fb365cf` | `552e262828de` |
| `gin-template-monolith` | `9da76ab` | `174dc9f131bb` |
| `nest-template-monolith` | `165b02d` | `b692210dfeea` |
| `spring-template-monolith` | `9c6bfd8` | `458388d651e1` |

### Integration and independent verification

- An independent audit matched all ten production image IDs and checked the runtime evidence. Spring reused the Maven and Alpine layers from the trusted build that had failed during Checkstyle.
- Stack `8ab0b08` passed 72 tests on Node 24.18.0 and the delivery, governance, web syntax and matrix checks.
- All three consumer suites passed against the nine clean revisions below. Node passed 37 tests, Go with reused caches covered 602 of 855 statements, and Python passed 73 tests at 90.37% coverage.
- All five pairs passed independently on fresh copies. Next.js with NestJS took 68 seconds, Next.js with Django 32 on the final patch, Angular with Gin 87, React Router with FastAPI 29 and TanStack Start with Spring Boot 33. These are single verification runs. Disposable overrides restricted listeners to loopback. The pair assertions are unchanged.
- The independent standards reviewer approved all ten final candidates and the release drafts. The reviewer matched ten patch digests and nine clean packages and found no gate removals. All ten patches applied independently to fresh base archives. The resulting files and executable bits matched the working copies.
- A separate whole-goal reviewer approved the local candidates after checking the full patch hashes, build and runtime evidence, integration and consumer results, security and coverage checks, measurements and recovery artifacts. This included the matching SQL rows, eight migration histories and request IDs in the response headers, bodies and logs.
- The isolated builder VM, test databases, temporary image tags and Docker-visible scratch directory have been removed. The default Docker context stayed in place. The handoff includes ten separate patches, their full base commits and SHA-256 digests, eleven PR drafts and the Stack documents.

### Local candidate upgrade and recovery

Both remotes still end at v0.2.0. Next.js commit `e69b6fa` follows that tag. The rehearsal started from fresh v0.2.0 archives of Next.js and NestJS, renamed both packages and added the Dispatch page and form. The two complete upstream diffs through the local candidates applied cleanly. The custom files matched byte for byte. Frozen installs and all four production builds passed.

The exercise ran the built applications behind a local HTTPS proxy, verified its certificate with curl, and used disposable PostgreSQL 18 and fresh Redis instances. Readiness required both dependencies. Each phase ran migrations twice with identical completed history and loaded the custom page.

| Phase | Result |
| --- | --- |
| Tagged pair | Created Dispatch A. The 201, 422 and 200 response IDs differed between headers and bodies. |
| Restore | Restored a custom-format dump into a separate database. The SQL row matched exactly and the tagged frontend listed it. |
| Local candidates | Created Dispatch B. The 201 create, 422 field error and 200 list each had matching IDs in response header, JSON and API log. Both records were readable. |
| Code rollback | Restarted the tagged pair against the upgraded database. Both SQL rows matched byte for byte and were visible through the frontend. The tagged request ID mismatch returned. |

No database password appeared in the captured application or migration logs. This exercise covers compatible schemas. A future tagged release still needs its own verification.

### Performance investigation

Each Angular trial started a fresh container from the same development image in a 6 GiB, three-vCPU VM. Dependencies were installed and the CLI cache started empty. Both HTTP requests had to return 200 with the rendered home component and prerender marker. The separate build uses the development configuration and prerenders one route.

| Measurement | Run 1 | Run 2 | Run 3 |
| --- | ---: | ---: | ---: |
| Development build, elapsed s | 33.45 | 31.49 | 37.24 |
| Build cgroup peak sampled, MiB | 4,971 | 4,654 | 5,247 |
| Serve bundle, CLI seconds | 3.39 | 4.23 | 4.76 |
| TCP ready from start, s | 6.64 | 7.49 | 10.63 |
| Peak before first request, MiB | 1,247 | 1,198 | 1,212 |
| First HTML response, s | 46.02 | 73.19 | 51.92 |
| Second HTML response, ms | 21 | 26 | 28 |
| Peak through first response, MiB | 4,788 | 4,819 | 5,246 |

One preliminary request exceeded a 45-second diagnostic deadline. All three repeats completed within 150 seconds without a cgroup OOM event. The largest observed increase came after the listener opened. Vite reported dependency optimization in this period. These timings include concurrent host work and do not isolate optimization cost or establish a minimum VM size. Keep the 6 GiB guidance, normal prebundling, compiler checks and budgets. Earlier lower-memory tests with prebundling disabled still exhausted memory.

For Gin, three local repetitions of the four `make check` targets used Go 1.27.5, retained caches and the CI database URL pointing at an unreachable port. Wall seconds in order were 70.16, 11.17 and 16.31 for lint, 1.01, 0.51 and 0.76 for formatting, 29.77, 12.85 and 11.58 for tests and 35.88, 26.96 and 11.66 for coverage. Each coverage run counted 602 of 855 statements. The first lint run included installing the pinned linter. These are local observations during other checks. They support measuring tool setup on comparable CI runners before changing any gate.

Gin’s pinned linter reported deprecated gofumpt `extra-rules` in the shared configuration. Treat that migration as a separate package release with consumer verification.

## Prior local verification

All ten starters passed fresh setup, project checks, production application builds and the configured security gates. All five local pairs and three package consumer suites passed. Existing coverage policies stayed in place. The release pass above resolves the three container download failures from this baseline.

| Starter | Tests and exercises | Coverage |
| --- | --- | --- |
| Next.js | 37 unit and server tests, 5 browser journeys | 69.13% lines |
| React Router | 97 tests, 5 browser journeys | 79.26% lines |
| TanStack Start | 49 tests, 5 browser journeys | 80.64% lines |
| Angular | 40 tests, 5 browser journeys | 84.67% lines |
| Astro | 12 Vitest tests, logging check, 5 browser journeys | 51.53% lines |
| NestJS | 38 unit and 46 end-to-end tests | 73.38% lines |
| Django | 66 tests, TLS and deployment checks | 93.62% against 80% |
| FastAPI | 73 tests, migrations and health probes | 90.37% against 80% |
| Gin | Unit and PostgreSQL integration suites | 70.4% and 78.9% of statements |
| Spring Boot | 24 tests, Flyway and renamed jar | 416 of 549 lines |

### Astro

On `465643a` the original Compose file failed the app-only check. Seven configuration checks passed after the change. One container served the home page and health output without a backend. The canonical URL and Open Graph URL both reflected the selected port, 39710.

The production build generated three pages, the configured canonical URL, a sitemap and a static health response with a build timestamp. With external requests blocked, Chromium showed the home title and main icon with JavaScript disabled. With JavaScript enabled the health status read OK and the theme switch worked. The two islands loaded alongside shared code and the client router. The six local scripts totaled 370,518 bytes, or 115,894 bytes compressed individually with gzip. The health and provider chunks accounted for 3,900 and 26,430 compressed bytes respectively. The shared runtime prevents attributing the entire payload to either island.

Two clean starts reproduced a Playwright failure. Astro 7.5.1 detected the agent, started in the background and let the parent process exit. A retry reused that server, hiding the failure. The test command now uses Astro's `--ignore-lock` to keep the server in the foreground and CI refuses to reuse an existing server. The ordinary development command is unchanged. The package audit reported three moderate findings below the high-severity threshold. Both Trivy scans passed.

On patch `23e3e9edfd4b`, both cold starts passed all five browser tests (16.0 and 21.1 seconds) and left port 3000 free. With a separate temporary HTTP server occupying that port, Playwright correctly refused to run in CI mode.

### TanStack Start

At `b651a4f` the original Compose configuration failed the app-only check. Seven updated configuration assertions passed. The development image served the configured public URL and returned 503 before connecting the backend. After connection, task creation returned 201 with matching request IDs and the list included the task. The README now identifies Vite 8.

The disposable board type-checked with the generated API types. Its heading appeared in the raw HTML. The browser ran the relative-URL task query, submitted a mutation and rendered the new task after cache invalidation. The trace included an aborted early GET followed by successful reads. The frozen install, project check (49 tests), production build, five browser tests, coverage (80.64% lines), package audit and both Trivy checks passed.

### React Router

At `e0d2c3b` the original Compose configuration failed the app-only check. Seven updated configuration assertions passed, including public URL overrides, `APP_PORT` precedence, the `PORT` fallback and forwarding to the configured backend. A real container served home, health and the expected 503 before connecting the API. Against NestJS, task creation, request ID correlation and listing passed. The README now describes Vite 8 and the explicit route registrations.

The first disposable form timed out during cold development startup. A browser trace on the rerun showed Vite reloading the page during dependency optimization. After hydration, the test refilled the field. React Router submitted the form through `/api/v1/tasks.data`, returned 201 and retrieved the record in the task list. Input retention during the reload was not tested. The form was confined to the rehearsal. Frozen install, project check (97 tests), build, five browser tests, coverage (79.26% lines), Trivy checks and high-severity audit passed. The audit reported one moderate finding. The installed React Router plugin still uses Vite's deprecated `envFile` option.

### Angular preset, rename and startup

Angular `958a9b5` now uses the existing `@teo-garcia/tsconfig-shared/angular` export in 0.2.2. The installed preset matched all 16 TypeScript options and four Angular settings. Both `tsc --showConfig` and Angular's compiler configuration matched before and after for the app and tests. An invalid template property failed with TS2339. The frozen install, project check, 40 tests and production builds passed on both configurations. Coverage was unchanged at 84.67% lines, 86.15% statements, 84.25% branches and 79.26% functions. The initial bundle remained 551.47 kB (500 kB warning, 1 MB error). The existing CommonJS warning for loglevel remains. Both reviewers cleared the preset.

Renaming the project to `dispatch-web` produced the expected server file, with matching package, Docker and CI entry points. The renamed server returned 200 at home and health. The final copy passed five Playwright checks, high-severity audit and both Trivy checks.

The original container passed a literal `--` to `ng serve`, which rejected the option and exited. After correcting the command, the development server rejected both loopback names with 400 despite healthy probes. The CLI replaces the production host list in development. Adding the three explicit loopback names to the serve settings fixed rendering on localhost and 127.0.0.1. An unlisted host returned 403. With no API, forwarding returned 503. With Gin, creation returned 201, the request ID matched the header, body and log, and the list included the task.

The 2 GiB and 4 GiB Docker VMs reported memory exhaustion during development runs. A temporary 6 GiB VM passed with the standard CLI command and the same image, with the updated config mounted. The minimum was not measured. Both reviewers cleared the changes. After the pair passed, the README memory suggestion changed from 4 to 6 GiB (final patch `a055625bb6a7`). The temporary VM was removed.

### Local integration checks

Stack `8ab0b08` ran the pair checks on disposable copies. Each pass verifies creation and listing through the frontend, a direct backend read, request ID correlation and a rejected blank title. The harness bound database ports to loopback and removed its own volumes after shutdown. The short patch IDs below are the first 12 hex characters of SHA-256 over `git diff --binary HEAD` in each independent checkout.

| Pair | Frontend base + patch | Backend base + patch | Result |
| --- | --- | --- | --- |
| Next.js + NestJS | `4999ac9` + `eed608a6086f` | `165b02d` + `b692210dfeea` | Passed |
| Next.js + Django | `4999ac9` + `eed608a6086f` | `a4a07c3` + `9bd1166f55dd` | Passed |
| Angular + Gin | `958a9b5` + `64fbf9dd5706` | `9da76ab` + `174dc9f131bb` | Passed |
| React Router + FastAPI | `e0d2c3b` + `90fca8b42c71` | `fb365cf` + `552e262828de` | Passed |
| TanStack Start + Spring Boot | `b651a4f` + `e84be646ed75` | `9c6bfd8` + `458388d651e1` | Passed |

All three shared consumer suites passed using the nine revisions below. The Node suite installed tarballs from the four local presets into a new Next.js copy and passed lint, types, formatting and 37 browser and server tests. The Python suite used the three local wheels with FastAPI. The Go consumer used `--reuse-cache` with a new checkout, generated config and reports. The two sibling packages passed version comparisons and Gin's check at 70.4% coverage.

### Gin adoption

On `9da76ab`, following the old instructions left migration 2 dirty on an empty database. PostgreSQL reported that `tasks` did not exist. In a renamed Go module, replacing both sample pairs with a single numbered deliveries pair produced clean version 1. A repeat deploy had no work and SQL confirmed only the intended domain table. The README distinguishes fresh baselines from applied history and identifies task-specific CI fixtures, assertions and conformance. The starter's SQL is unchanged.

Fresh module download, Go 1.27.5, pinned golangci-lint, `make check`, production build, govulncheck and both Trivy checks passed. The sample migrations reached clean version 2 twice. The PostgreSQL lifecycle test passed with and without coverage, preserving the seeded row. Unit coverage was 70.4% (602/855 statements) and integration coverage 78.9% (675/855). The first concurrent coverage run collided on the same output file, so both figures come from sequential reruns.

Gin's production proxy returned 502 with a healthy app on `PORT=3999`. Production now uses port 3000 internally. Development still publishes and listens on 3999 when requested. Both 8080 and 39713 passed liveness, readiness and task creation and listing. The default run kept API docs off. The customized run verified the name, public OpenAPI URL and telemetry log identity. When combining the development observability overlay with production, leave `PORT=3000` for discovery and set `HTTP_PORT` for public access.

The VM rejected the registry certificate for the Dockerfile frontend. The runtime test used image `feada6850a79`, built from the three static Linux ARM64 binaries compiled with the same Go version, verified Alpine 3.24 and the local dumb-init binary. The release pass above subsequently verified the stock Dockerfile. Both reviewers cleared the changes.

### Spring Boot adoption and deployment

On `9c6bfd8` a disposable rename to `com.teogarcia.dispatch` and `dispatch-api` broke the artifact-specific Docker copy. Matching the executable `target/*.jar` as in the Makefile fixed it. The packaged jar and the runtime copy had the same SHA-256. Both the stock and renamed projects passed formatting and `make check` on JDK 25, with 24 tests and 416/549 covered lines (no enforced floor). The stock production build and both Trivy checks passed.

With `PORT=3999` nginx previously returned 502 despite a healthy app. Production now keeps the app on 3000 and the probe uses its actual port. Development still renders 3999. On 8080 and 39712, the renamed runtime passed two Flyway runs (two migrations, then no changes), readiness, liveness and task creation and listing against PostgreSQL and Redis. Compose now passes the optional name settings. The API returned `Dispatch Service` and Prometheus used `dispatch-metrics`. The instructions cover both the local database URL and Compose database name.

An independent container build packaged the renamed jar in image `303ab425ddfd` with runtime user `spring`. Registry and Alpine certificate errors in the VM required verified Maven and JRE aliases, the bundled Dockerfile parser and a copy of dumb-init from the NestJS image in the disposable build. The release pass above subsequently verified the original package download. The runtime checks used image `f1aee2b3665c` with the host-built jar. Both reviews cleared the fixes.

### FastAPI and the shared Python consumer

On `fb365cf` plus the README and production Compose patch, the app inherits the base internal port 8000, matching the existing Gunicorn listener. The nginx probe now uses its IPv4 listener. Both 8080 and 39711 passed liveness, readiness and task listing, including `PORT=3999` in the second run. Alembic ran twice without a second schema change. The isolated services and volumes were removed.

The documented frozen install, production image, Ruff, format check (60 files), mypy (52 files) and all 73 tests passed, including the mounted route rate limit. Line coverage was 90.37% against 80%. Trivy passed both scans and pip-audit reported no known issues, skipping the unpublished starter. The harness generated the shared Ruff config before checking file discovery. Both reviewers cleared the change.

Stack `8ab0b08` built wheels from Ruff `20a2083`, mypy `64efc60` and pytest `f16313a`. The shared Python consumer passed configuration comparisons, lint, formatting, typing and 73 tests at the same 90.37% in a separate FastAPI copy. All three package checkouts remained clean.

### Django port settings and frozen install

The production overlay advertised `PORT=3999` even though Gunicorn, nginx and the probe all used 8000. Removing the override lets the base Compose setting supply 8000. Development still maps the selected host port to 8000. The quick start now uses the frozen install specified by the starter.

Fresh install, production image, repeated migrations, live and ready probes and empty task listing passed at host ports 8080 and 39711, the latter with `PORT=3999`. Coverage remained 93.62%. The temporary parent ignore file initially caused Ruff to skip Python files. After giving the scratch copy its own repository, the complete check passed with 61 lint targets, 66 formatted files, 57 mypy targets and 66 passing tests. Trivy and pip-audit passed at the configured thresholds. Both reviewers cleared the change.

### NestJS production Compose

With `PORT=3999`, the app passed its own probe but nginx returned 502. Its separate probe resolved localhost to IPv6 and failed to connect. The production overlay now keeps the internal port at 3000 and tests nginx on 127.0.0.1. Both Compose modes pass through `APP_NAME`, which was missing from the rendered environment. Development still published 3999 in the configuration test.

With the verified disposable image below, both default 8080 and custom 39711 on loopback returned live and ready 200, with the renamed service reporting Dispatch. All four containers became healthy. The test used isolated names, shorter health intervals and fresh volumes. Trivy scans and formatting passed. Both reviewers cleared the changes. Test services and volumes were removed.

### NestJS adoption

On `165b02d`, `APP_NAME=Dispatch` returned the configured name but one of 45 end-to-end tests expected the template literal. The revised assertion checks the supplied name or the documented fallback. All 45 passed with Dispatch and again with an empty name. The project check and production build passed. The change affects only the assertion. Both reviewers cleared it.

### NestJS strict typing

The starter now inherits strict checks, consistent filename casing and common settings from the existing base package. It retains NodeNext resolution and Vitest globals, and checks switch fallthrough. All 36 initialization diagnostics were confined to decorated fields on input, output and test classes. Local definite assignment assertions leave other classes checked. The original compiler accepted four invalid examples. The new configuration rejected null assigned to a string, implicit any, an invalid call argument and an uninitialized class field. A fifth probe failed with TS7029 for switch fallthrough.

Strict null checks initially changed the OpenAPI type of both task description inputs from string to object. The new end-to-end test and Stack's documented type checker both rejected this. Explicit string metadata restored both nullable fields. Sorted OpenAPI JSON matched the original byte for byte. A valid create returned 201 and null title, missing title and extra field each returned 422 with identical normalized responses.

The final project check, build, 38 unit tests, 46 end-to-end tests, coverage (73.38% lines, unchanged), high-severity pnpm audit and Trivy filesystem and Dockerfile scans passed. The audit reported one low and three moderate findings below the gate. Independent reviews cleared the corrected contract and compiler changes. The stock container build reproduced the Prisma TLS download failure. A disposable build supplied the verified engine for the same Prisma revision as the pilot. The resulting application image was `sha256:d9ac3a1dfab904df4f91dd245db3051bb76143bd2bdfbc2bb6cba2821b5a019a`. The repository Dockerfile and certificate verification are unchanged.

### Next.js standalone Compose

On `4999ac9` plus local changes to Compose, the example environment and README, the development app no longer starts PostgreSQL or Redis. It receives the server-only API URL. The host port comes from `APP_PORT`, then `PORT`, then 3000. The public URL follows that port unless overridden. The original file failed the app-only check. After the change, seven configuration assertions passed. Review reproduced a conflict with the old example environment. Following the README to comment out the two obsolete defaults restored the legacy port and automatic URL at 39124.

The isolated Docker test ran with 5432 and 6379 already occupied. The live test restricted the published port to loopback at 39710, with the stock port mapping checked separately by Compose rendering. Home, health and the sitemap passed. The proxy returned 503 without a backend. With the disposable NestJS v0.2.0 API, task creation returned 201, the response header and body preserved the supplied request ID and the list included the task. No existing database or volume was changed.

The updated snapshot passed `pnpm check` (37 tests), production build, development image build and Trivy filesystem and Dockerfile checks. The unchanged lockfile passed `pnpm audit --audit-level=high`. The baseline browser and coverage runs below used the same application source. Both independent reviewers cleared the change.

### Dispatch pilot

The disposable pair started from Next.js `49f6a9b` and NestJS `d9aa884` (v0.1.0) and adopted Next.js `45f75ca` and NestJS `f4dd42f` (v0.2.0). The custom delivery board uses the existing task domain. All data was synthetic.

- Renamed the two release copies to Dispatch and added a delivery queue at `/dispatch` with existing task hooks. Frozen installs on a warm pnpm store took 21.6 seconds for the web app and 19.9 seconds for the API, one observation each. Next.js local checks and production build passed.
- Setting `APP_NAME=Dispatch` exposed an end-to-end assertion expecting the template name. The unmodified NestJS starter at `165b02d` also contained that literal in `test/app.e2e-spec.ts`. Comparing to the supplied name in the copy passed 33 unit and 40 end-to-end tests. The local API production build passed.
- Docker could fetch npm packages after retry. The Prisma Linux engine download failed container TLS verification. The isolated API build now uses the same engine downloaded over verified host HTTPS and checked against both published hashes. The active starter Dockerfile is unchanged.
- The v0.1.0 pair ran over local TLS with mounted test secrets. Two migration runs left identical history. A new database restored from the backup matched the original SQL rows exactly. The restored task was returned by both read and list through the frontend.
- In Chromium both themes passed field feedback, creation, reload and the accessibility checks before failing the request ID comparison. The header and the JSON body carried different IDs. The rehearsal kept this assertion for the upstream fix.
- The [NestJS v0.2.0 notes](https://github.com/teo-garcia/nest-template-monolith/releases/tag/v0.2.0) specify one validation format. On v0.1.0 an array POST and invalid status query returned 422 with no field errors. Both release patches applied to the customized copies. TypeScript caught the change from an array to a field map. The form now reads the title messages directly.
- On the v0.2.0 pair, NestJS passed 35 unit and 44 end-to-end tests. Next.js passed 18 browser unit tests and 11 server tests. Regenerating the client types from the running API matched the v0.2.0 schema byte for byte. Both development copies produced production builds. The two dispatch journeys still failed on the request ID assertion after creating and reloading a delivery.
- Applying Next.js commit `e69b6fa` separately to the web copy brought all seven Chromium tests to green, including request correlation and both color schemes. The patched web check passed 18 browser unit and 14 server tests. A separate standalone browser run confirmed a working home page and recoverable delivery error without an API. The deployed exercise uses the two tagged releases without this later fix.
- The official Nest resource generator produced correct ESM imports. Full CRUD included numeric ID conversion, placeholder responses, empty DTOs and nine lint errors. For a new module, prefer `nest g resource modules/deliveries --type rest --no-crud --format` followed by import sorting. Use the example for validation, string IDs, persistence, OpenAPI and tests. The existing generated types, client and hooks handled the dispatch feature without another dependency.

### Local recovery evidence

Both v0.2.0 images replaced their predecessors. Over verified HTTPS, the custom page returned 200 after restore, upgrade and rollback. The upgrade fixed both 422 responses, returning message arrays for `body` on POST of `[1]` and `status` on an invalid filter. The same checks confirmed the old behavior on rollback. Both migrations ran twice without changing migration history. The SQL comparison covered one restored row and two rows after rollback, including a record created on v0.2.0. Both were readable through the frontend. This verified code rollback on a compatible schema. The check for the mounted database password found no occurrence in the captured logs.

The SHA-256 values identify the locally built images. Registry manifests were outside this exercise.

| Local image | Image ID |
| --- | --- |
| sqpilot-web:v1 | `sha256:72c189d650b355a20ac4b7c87f213212c7b095b593c26f9007b25f6ef6237cb8` |
| sqpilot-api:v1 | `sha256:cf7894bf935224b6578e79a8f4f934b61b28b87f8fb3cdf499ce4a7a1b0ea580` |
| sqpilot-migrate:v1 | `sha256:8650cec2847918abf0dcce3bb5342ca6fea1b1fa4736fa7b7fd20ebd2ac8dd8a` |
| sqpilot-web:v2 | `sha256:43389a3d3ad5278a2c2e40a6a9b256cd09401940b55b46894cbfacb038ee3a0f` |
| sqpilot-api:v2 | `sha256:e933033cfdbe9efdbab299a89ccccf0d87f6aa738e8be0bf60ebb3c3642c861d` |
| sqpilot-migrate:v2 | `sha256:02b167bc61f429888821b012d0f7881e2acf052aa9684777e65d8a58d8429bfe` |

### Django deployment verified locally

On `a4a07c3` plus the local patch, the original HTTP liveness check returned 301 with localhost allowed and 400 with a production-only host list. The regression test failed before the change. The exact probe path is now exempt and the app trusts the forwarded scheme only when configured behind a controlled proxy. In the actual nginx container, localhost resolved to IPv6 and failed on the IPv4 listener. Using 127.0.0.1 made the probe pass.

- Fresh frozen install, Ruff, mypy, system and deployment checks, and all 66 tests passed. Coverage was 93.62% against 80%. Injecting invalid HSTS configuration for the deployment target made the project check fail.
- The production image built and migrated. All four containers were healthy. HTTP liveness returned 200. Readiness followed one redirect to verified HTTPS 200 with PostgreSQL and Redis up. The proxy overwrote the supplied scheme. The isolated project and test volumes were removed.
- Trivy filesystem and Dockerfile scans passed at the shared policy threshold. pip-audit found no known dependency issues and skipped the unpublished local project. Both reviewers cleared the final changes. No remote build or deployment was made.

## Earlier catalog and CI evidence

- Stack `8ab0b08` on Node 24.18.0 passed all 72 documented tests after allowing loopback for local test servers. Governance, delivery checks against the ten local starters, web script syntax and the five-pair matrix check also passed.
- Renovate 44.65.0 validated `renovate/active.json` locally.
- [Full PR run at e1ce4e1](https://github.com/teo-garcia/stack/actions/runs/51227130797) passed all five pairs, all three package consumer suites and delivery. [The push at 8ab0b08](https://github.com/teo-garcia/stack/actions/runs/51227582694) ran conformance only, as configured. These runs do not establish the exact independent revisions tested locally.
- The full PR took 143 seconds from workflow start through update, with 557 seconds summed over job durations. The [previous manual run](https://github.com/teo-garcia/stack/actions/runs/51225512884) took 208 and 765 seconds respectively. Both succeeded. These elapsed times exclude billing adjustments and do not establish a performance trend.
- In disposable copies, the accepting backend fixture was forced to return numeric task IDs. The contract test failed with the ID type error in 0.58, 0.50 and 0.50 seconds. The unchanged fixture passed in 0.53 seconds. Adding a string assignment to a numeric variable in NestJS made the production build fail with TS2322 in 4.70, 6.96 and 5.36 seconds. Builds before and after passed. These are local command times through failure, excluding runner setup and queueing. Retain both checks.

### Local performance baseline

Fresh archives of Next.js `4999ac9` and NestJS `165b02d` used Node 24 and frozen pnpm installs. The installs took 14.09 and 14.24 seconds respectively with local caches available. Prisma generation took 7.36 seconds. Every timed check and build passed. Values are wall seconds in run order, with build and dependency caches retained between repetitions.

| Starter | Project check | Production build | Tests per check |
| --- | --- | --- | --- |
| Next.js | 38.39, 26.58, 15.65 | 22.56, 8.21, 9.48 | 37 browser and server |
| NestJS | 54.37, 43.42, 49.59 | 8.13, 4.92, 5.77 | 38 unit |

Next.js passed five Chromium journeys and measured 69.13% line coverage over 37 browser and server tests. NestJS passed 45 end-to-end tests separately and reported 73.38% lines across all 83 tests. Both projects report coverage without a numeric threshold. Retain the current reports and exclusions.

From `pnpm dev` to the first healthy HTTP response, separate processes with retained caches took 5.47, 4.14 and 3.36 seconds for Next.js and 16.44, 14.29 and 14.34 seconds for NestJS. The database and cache services were already running. These measurements include development compilation.

Three production process starts used isolated PostgreSQL and Redis. A disposable Node preload restricted the API listener to loopback. Start to first successful health response took 5.86, 5.38 and 7.24 seconds for NestJS readiness and 2.73, 1.03 and 0.94 seconds for Next.js health. Process resident memory after each workload was 333–360 MiB for NestJS and 168–180 MiB for Next.js. In fresh Chromium 160 sessions, the home page loaded nine JS files with 159,353 encoded and 522,385 decoded bytes. First byte took 96, 28 and 16 ms. First contentful paint took 224, 112 and 108 ms.

One client requested the first ten of 100 seeded tasks with 20 warmups followed by 200 sequential requests per path on each start. The direct API ran first, then the frontend proxy. The test raised the throttle limit to 5,000. All 1,200 measured responses passed status, pagination and request ID checks. PostgreSQL counted 400 task SELECTs in each set of 200, consistent with one count and one page query.

| Path | p50 ms | p95 ms | Requests per second |
| --- | --- | --- | --- |
| NestJS | 5.35, 5.24, 5.35 | 6.46, 6.20, 6.49 | 183, 187, 183 |
| Through Next.js | 8.94, 8.31, 8.48 | 11.61, 9.84, 10.12 | 108, 118, 115 |

Keep the proxy and pagination logic. These observations describe local behavior with a single client. They do not measure capacity, peak memory or the isolated cost of forwarding.

### CI feedback time

From GitHub's workflow start to the end of the first failed step, [Next.js formatting](https://github.com/teo-garcia/next-template-fullstack/actions/runs/50350497691) took 118 seconds, including nine before the job started. The formatting step itself took one second. Three October NestJS dependency install failures took [115](https://github.com/teo-garcia/nest-template-monolith/actions/runs/40245179271), [162](https://github.com/teo-garcia/nest-template-monolith/actions/runs/40244908583) and [50 seconds](https://github.com/teo-garcia/nest-template-monolith/actions/runs/40119928551), including 63, 116 and three seconds before job start. These are historical examples on different revisions. Stack's CI workflow returned no failed runs. The synthetic cases above were local only. NestJS CI checks types before building.

The ten successful CI jobs linked below used 1,069 runner seconds in total, excluding separate security and Docker workflows. The largest were Gin (245 seconds, including 146 for the check without a database), NestJS (184, including 81 for the migration image) and Angular (150, including 47 for coverage). Browser installation was the longest step in each other frontend job (14–27 seconds). The full Stack PR's last pair was TanStack Start with Spring Boot, at 78 seconds including 39 for the pair check. Keep these checks intact. Repeated runs on equivalent runners would be needed to justify changes to caching or job order. A PR adding this report runs the full matrix under the current path rules.

### Independent starter checks

Each baseline revision passed its own checkout, setup, test and conformance job, Docker build and security workflow. These links cover the committed sources. Local patches have separate verification records above or below.

| Starter | Revision | Successful baseline runs |
| --- | --- | --- |
| Next.js | `4999ac9` | [CI](https://github.com/teo-garcia/next-template-fullstack/actions/runs/51224017577) · [Docker Build](https://github.com/teo-garcia/next-template-fullstack/actions/runs/51224018675) · [Security Scan](https://github.com/teo-garcia/next-template-fullstack/actions/runs/51224018729) |
| React Router | `e0d2c3b` | [CI](https://github.com/teo-garcia/react-router-template-fullstack/actions/runs/51224133684) · [Docker Build](https://github.com/teo-garcia/react-router-template-fullstack/actions/runs/51224134897) · [Security Scan](https://github.com/teo-garcia/react-router-template-fullstack/actions/runs/51224134847) |
| TanStack Start | `b651a4f` | [CI](https://github.com/teo-garcia/tanstack-template-fullstack/actions/runs/51224098198) · [Docker Build](https://github.com/teo-garcia/tanstack-template-fullstack/actions/runs/51224099458) · [Security Scan](https://github.com/teo-garcia/tanstack-template-fullstack/actions/runs/51224099691) |
| Angular | `958a9b5` | [CI](https://github.com/teo-garcia/angular-template-fullstack/actions/runs/51224180725) · [Docker Build](https://github.com/teo-garcia/angular-template-fullstack/actions/runs/51224182102) · [Security Scan](https://github.com/teo-garcia/angular-template-fullstack/actions/runs/51224182050) |
| Astro | `465643a` | [CI](https://github.com/teo-garcia/astro-template-fullstack/actions/runs/51224914750) · [Docker Build](https://github.com/teo-garcia/astro-template-fullstack/actions/runs/51224915793) · [Security Scan](https://github.com/teo-garcia/astro-template-fullstack/actions/runs/51224916020) |
| NestJS | `165b02d` | [CI](https://github.com/teo-garcia/nest-template-monolith/actions/runs/51224128867) · [Docker Build](https://github.com/teo-garcia/nest-template-monolith/actions/runs/51224130472) · [Security Scan](https://github.com/teo-garcia/nest-template-monolith/actions/runs/51224130356) |
| FastAPI | `fb365cf` | [CI](https://github.com/teo-garcia/fastapi-template-monolith/actions/runs/51223983816) · [Docker Build](https://github.com/teo-garcia/fastapi-template-monolith/actions/runs/51223984942) · [Security Scan](https://github.com/teo-garcia/fastapi-template-monolith/actions/runs/51223984729) |
| Django | `a4a07c3` | [CI](https://github.com/teo-garcia/django-template-monolith/actions/runs/51223987178) · [Docker Build](https://github.com/teo-garcia/django-template-monolith/actions/runs/51223988429) · [Security Scan](https://github.com/teo-garcia/django-template-monolith/actions/runs/51223988403) |
| Gin | `9da76ab` | [CI](https://github.com/teo-garcia/gin-template-monolith/actions/runs/51224286405) · [Docker Build](https://github.com/teo-garcia/gin-template-monolith/actions/runs/51224287538) · [Security Scan](https://github.com/teo-garcia/gin-template-monolith/actions/runs/51224287863) |
| Spring Boot | `9c6bfd8` | [CI](https://github.com/teo-garcia/spring-template-monolith/actions/runs/51224044275) · [Docker Build](https://github.com/teo-garcia/spring-template-monolith/actions/runs/51224045463) · [Security Scan](https://github.com/teo-garcia/spring-template-monolith/actions/runs/51224045607) |

## Original quality plan

| Priority | Evidence and impact | Acceptance test | Cost and risk |
| --- | --- | --- | --- |
| 1. Django health under TLS | In-process HTTP GET to `/health/live` returned 200 with redirects off and 301 with `SECURE_SSL_REDIRECT=true`. The README recommends enabling this with TLS. The internal Compose probe requires 200 and nginx waits on that probe. | Repeat both cases, then start an isolated TLS setup. Verify internal liveness, external redirect and HTTPS request without a loop. Check the deployment validation command separately. | Small, deployment-sensitive. Preserve HTTPS enforcement for public routes. |
| 2. Independent project pilot | The four SSR starters have task clients. The sample home screens show an icon. Stack tests create and list tasks over HTTP. A developer still has to connect a form and handle errors. | In disposable Next.js and NestJS copies, create and reload a record, show field errors, verify request IDs, then rename and change the feature. Prove an upstream fix preserves the customization. | Medium. Keep the example removable and home usable without an API. Decide on a permanent example after the pilot. |
| 3. Standalone frontend Compose | Rendering with `APP_PORT=3999` selected 3000 plus PostgreSQL and Redis for Next.js, React Router, TanStack Start and Astro. Angular selected 3999 and only the app. None of the four SSR app environments received the supplied `API_BASE_URL`. | Run a standalone frontend with database ports occupied, then forward to a reachable API. Verify Astro builds independently. Keep existing volumes. | Small per repository. Check existing `PORT` users before changing precedence. |
| 4. Fresh adoption instructions | Gin's deletion instructions leave a migration that alters a missing table. Spring's artifact rename conflicts with the Docker copy pattern. Both were found by source inspection. | On isolated copies, apply a new Gin baseline twice to an empty database and build a renamed Spring image through its health check. | Small. Never rewrite an applied migration. |
| 5. Backend container ports | With `PORT=3999`, NestJS, Gin and Spring configure the app and probe for 3999, while nginx targets `app:3000`. FastAPI and Django bind their images to 8000 even when Compose passes 3999. | Repeat with default settings and `PORT=3999`. Verify the app, probe and nginx agree on the internal port and a public request succeeds. Vary `HTTP_PORT` independently. | Small per repository. Verify custom deployment overrides. |
| 6. Strictness and configuration | NestJS advertises strict typing but overrides three strict checks. TypeScript 6.0.3 passed the current config. Enabling all three produced 36 TS2564 initialization errors. Excepting property initialization alone passed in a diagnostic run. Angular duplicates the shared compiler options. | Verify DTO hydration, validation and OpenAPI output before deciding on initialization changes. Compare Angular effective configs, build, tests and coverage before adopting the preset. | Medium for DTOs, small for Angular. Keep existing checks and avoid broad exceptions. |

These are the initial findings. The Django baseline used the test client with localhost allowed and one proxy hop. The follow-up above exercised containers and TLS. The original Compose findings came from rendered configuration with synthetic settings. The Stack pair launcher uses a separate setup path.

## Choosing an opinionated starting point

Choose tools that remove manual decisions for the same working feature. Prefer the framework's own conventions, then official tooling, then maintained integrated tools. Compare manual steps, required corrections, tests, build output and upgrade effort. Keep the existing solution if the alternative adds work or loses behavior.

| Starter | Phase 5 decision | Why |
| --- | --- | --- |
| NestJS | Adopt Nest DTO classification and grouped errors. | Preserve [strict requests and the public 422 envelope](#nestjs-validation). |
| Angular | Adopt stable Angular Query and its hydration support. | Remove manual prefetch while preserving keyed caching, retries and fresh health. |
| React Router | Keep native resource loaders and actions plus optional browser Query hooks. | The [route trial](#frontend-trials) added code and delayed loading feedback under compression. |
| Next.js | Keep the App Router, Route Handler and typed hooks. | The handler reads the upstream at runtime. Use a Server Component and Server Action when a route needs server-owned data. |
| TanStack Start | Keep generated file routes, server handlers and browser Query hooks. | Server-side task loaders would also need a server-aware API client and per-request hydration. |
| Astro | Keep static pages, sitemap and one React controls island. | The [built export](#static-astro-output) works without JavaScript. No task backend is required. |
| Django | Keep the ORM, deployment check, django-redis and django-ratelimit. | The [expiry trial](#other-backend-choices) favors atomic increments. Ninja’s default throttle uses separate reads and writes. |
| FastAPI | Keep Pydantic, Alembic and the tested SlowAPI combination. | The mounted route lost enforcement on both newer versions tested. |
| Gin | Keep native binding, embedded SQL migrations and the existing CORS middleware. | gin-contrib/cors rejects unlisted origins with 403. The current contract omits permission headers and answers preflight with 204. |
| Spring Boot | Keep Actuator behind the public readiness mapping and retain string serializers. | Auto-configuration alone changes the named template. Stack also needs its own readiness body and degraded 503. |

## Nine shared packages to preserve

| Package and inspected revision | Consumer evidence and decision |
| --- | --- |
| ESLint `56bc73d` | Six TypeScript starters. Retain framework checks and negative fixtures in `scripts/consumer-smoke.mjs`. |
| Prettier `c3dcfa6` | Six TypeScript starters and sibling packages use the defaults. Preserve formatting fixtures. |
| TSConfig `31c02b4` | Angular uses the matched preset. NestJS inherits the base and keeps NodeNext resolution and Vitest types. |
| Vitest `1cb4cd5` | Four frontends import presets. Angular uses its native test builder. Keep coverage parity before changing integration. |
| Ruff `20a2083` | Both Python Makefiles generate local config from the installed preset. Check a fresh install and a failing lint fixture. |
| mypy `64efc60` | Both apps carry baseline settings and local plugins. Stack verifies FastAPI drift in `conformance/shared-packages/python.py:82–88`. Compare Django too. |
| pytest `f16313a` | FastAPI has drift checks for markers, discovery and async mode at lines 90–100 of that script. Test a deliberately changed Django setting before extending checks. |
| golangci-lint `535df67` | Gin generates lint config with an overlay. Retain version comparisons in `conformance/shared-packages/go.mjs:58–83`. |
| Go test tooling `7a8b9c2` | Gin pins v0.1.0. Keep coverage merging in `Makefile:88–106` until a verified release includes the duplicate-block fix and totals, LCOV and HTML agree. |

## Prior review and limits

The coordinator maintains this record after checks, decisions and handoffs. Separate standards and whole-goal reviews found no remaining blocking regression. Both included the final Astro startup change and the occupied-port test.

The ten starters remain independent. All nine shared packages are unchanged. The GitHub workflow links describe committed baselines. The review branches still need hosted CI. Framework and support choices are unchanged. See the [roadmap](ROADMAP.md) for the remaining follow-ups.
