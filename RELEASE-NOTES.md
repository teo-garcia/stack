# Stack release drafts

**Reviewed candidates** · The [hosted PR checks](STACK-QUALITY.md#starter-promotion) include a scan of each smoke-tested production image. Version tags, publication and deployment remain separate decisions. Verify the rebuilt image digest before rollout.

**Backend documentation** · All five servers support the local Swagger create, read and validation exercise. NestJS now defaults its standalone container to production with documentation disabled. Review environment settings before upgrading.

### Web hosting cleanup

The five web starters exclude local hosting output from version control, lint and Docker build contexts. Next.js, React Router and TanStack Start no longer ship hosting platform configuration. React Router uses its Node server directly. Reinstall with the frozen lockfile. Projects serving static assets separately should apply the same security headers at that boundary. Check any connected deployment automation before upgrading.

### Phase 5 follow-ups

- **NestJS** · Nest now groups validation messages by field. Existing 422 responses, including nested paths and unknown-field errors, stay compatible. Review custom parameter decorators, Date and Buffer if an adopted application validates those types through this pipe.
- **Angular** · Replace the experimental Query adapter with the stable adapter and its devtools package. Run `pnpm install --frozen-lockfile` and update any custom imports using the [migration guide](https://tanstack.com/query/latest/docs/framework/angular/guides/migrating-from-experimental). Successful task queries now transfer to the browser during hydration. Health still refreshes on the client.

### Phase 4 follow-ups

- **Stack** · The backend contract now verifies that a rejected update leaves all seven stored fields unchanged, including when a valid change accompanies a rejected field. Consumers need the updated action revision.
- **Astro** · The static page remains usable without JavaScript. The theme and health controls share a single island and appear after hydration. The theme preference still applies before the controls load.

### Changes shared by several review branches

- **All web starters and NestJS** · Security jobs validate the frozen lockfile and audit it without installing packages or running lifecycle scripts. Regular CI still installs dependencies. Web CI now provisions Chromium after lint, types and formatting.
- **Angular, Next.js, React Router, TanStack Start and NestJS** · Production images refresh Alpine packages and omit npm and npx from the runtime filesystem. Check custom commands and use the direct Node entrypoint. Build stages retain their tools.
- **Gin and Spring Boot** · Production images refresh Alpine packages. Spring Boot also updates managed Tomcat and Jackson versions. Revisit these overrides at the next parent update.
- **TanStack Start** · Let the route manifest supply the stylesheet link. Check the CSS response in the existing container smoke test.
- **NestJS and React Router** · Update the Nest CLI and OpenTelemetry packages together. The Phase 3 parser override is superseded by the web hosting cleanup.

The sections below describe the original changes and their checks. Include the applicable follow-ups above when drafting each repository’s release note. No version has been selected.

## Next.js · Run development Compose without a database

Start only the web app, pass the backend address through to the proxy and derive the public URL from a numeric host port. Document loopback bindings and the settings carried over by older copies.

**Checks** — 37 tests, five browser journeys, production build, container home, health and 404. The standalone proxy returned 503 without a backend and created and listed tasks with NestJS.

**Release note** — Set `API_BASE_URL` to an address reachable from the container. For a loopback binding, set both `APP_PORT=127.0.0.1:3100` and `NEXT_PUBLIC_URL=http://127.0.0.1:3100`. If the old database and Redis services are unused, stop them with the previous Compose file before upgrading. Keep their volumes.

## React Router · Start the web app independently and forward task actions

Remove the development database and cache from Compose. Pass the API origin to the server. Document the Vite version, explicit route registration and public URL behavior.

**Checks** — 97 tests, five browser journeys, production container and a hydrated task form that created and retrieved a record. The disconnected proxy returned 503.

**Release note** — Configure `API_BASE_URL` for server requests. `APP_PORT` takes precedence over `PORT`. For host-address bindings, set `VITE_PUBLIC_URL` explicitly. Stop unused database and Redis services with the old Compose file and retain their volumes.

## TanStack Start · Separate local frontend startup from backend services

Start just the frontend and forward the configured API origin. Keep relative browser requests and the existing typed query and mutation paths.

**Checks** — 49 tests, five browser journeys, production container, rendered board heading, task creation and refreshed list. The disconnected proxy returned 503.

**Release note** — Use `API_BASE_URL` for the backend and `APP_PORT` for the host port. Set `VITE_PUBLIC_URL` explicitly when binding a host address. Stop unused database and Redis services with the previous Compose file and preserve their volumes.

## Angular · Restore container startup and reuse the shared compiler preset

Remove the extra CLI separator, allow the three development loopback names and supply the API and public URLs in Compose. Inherit the existing shared Angular preset with equivalent effective settings.

**Checks** — Compared app and test compiler configurations, rejected an invalid template, ran 40 tests and five browser journeys, and built the production and renamed applications. The development server rejected an unlisted host. Bundle budgets are unchanged.

**Release note** — Use `APP_PORT` for local access. Supply `NG_APP_PUBLIC_URL` when binding a host address. Set `API_BASE_URL` to connect the proxy. If Docker exhausts memory on startup, try a 6 GiB VM. The minimum remains unmeasured.

## Astro · Serve static builds with security headers and JSON health

Replace the preview process in production with unprivileged nginx. Use the official slim image, apply Alpine updates and suppress version output. Generate nginx directives from the existing header definitions. Include `docker/nginx.conf` and `docker/write-security-headers.mjs`. Keep local Compose independent and make browser tests own their server in CI.

**Checks** — 12 unit tests and five browser journeys passed. The new container check rejected the former image. Both default and custom-origin images served the configured headers, correct health type and custom missing page. The custom build used the chosen origin in metadata and the sitemap. Offline Trivy scans of both complete images found no vulnerable OS packages.

**Release note** — Build with `--build-arg PUBLIC_SITE_URL=https://example.org` using the real site origin. The image listens on 3000. Health describes the static build. Keep TLS and HSTS at the deployment layer. Stop unused services with the old Compose file and retain volumes.

## NestJS · Enforce strict types and align the production proxy

Keep NodeNext resolution while inheriting strict shared compiler settings. Limit definite assignment assertions to framework-populated fields. Preserve nullable string metadata in OpenAPI, test the configured application name and align nginx with the production listener.

**Checks** — 38 unit and 46 end-to-end tests passed. Invalid TypeScript fixtures failed. The sorted OpenAPI schema matched the baseline. The stock production and migration images built, and the renamed service passed health checks.

**Release note** — Use `HTTP_PORT` for production access. The internal port remains 3000. Check custom DTOs under strict compilation and verify the generated schema before deploying. No database migration is introduced.

## Django · Keep liveness reachable under TLS and fail deployment warnings

Exempt only the exact liveness path from redirects. Make forwarded scheme trust opt-in, correct the IPv4 nginx probe, inherit the Gunicorn port and run Django’s deployment checks in the project check and CI.

**Checks** — 66 tests, frozen install, production build, migrations, HTTPS readiness and HTTP liveness passed. Disabling redirects reproduced W008 with a successful exit before the fix and a failing exit afterward. Unsafe cookie, key, HSTS and debug settings also failed.

**Release note** — Enable `TRUST_FORWARDED_PROTO` only behind a trusted proxy that overwrites the header and prevents direct access. Export deployment values before running `make django-check-deploy`. Unset values use synthetic defaults. Replace any development key copied from an older template. The new example and local fallback trigger Django’s W009 when checked directly for deployment. Existing locally signed data may need to be recreated if the fallback changed. Production uses port 8000 internally.

## FastAPI · Match the production port and probe to the actual listeners

Remove the misleading port override, use IPv4 for the nginx probe and document the frozen install.

**Checks** — 73 tests, 90.37% coverage, two Alembic runs, production image and default and custom host ports passed. The shared Python consumer also exercised this starter.

**Release note** — Use `uv sync --frozen` for setup. Select the published production port with `HTTP_PORT`. Gunicorn continues to listen on 8000.

## Gin · Keep nginx reachable and document a clean domain baseline

Keep production traffic on the expected internal port. Pass the configured service identity into Compose. Correct the adoption instructions so a new project avoids a second migration that references a removed table.

**Checks** — Unit and PostgreSQL integration coverage measured 70.4% and 78.9% respectively. A fresh renamed baseline applied twice without drift. The stock image built all three binaries and passed runtime checks.

**Release note** — Keep applied migrations intact. Replace both sample migration pairs together only in a new, empty project. Use `HTTP_PORT` for production and keep `PORT=3000` for discovery when combining the observability overlay with production.

## Spring Boot · Package renamed applications and align production ports

Copy the single executable jar independently of its artifact name, pass through the app and telemetry names, and keep production routing on port 3000.

**Checks** — 24 tests, renamed jar checksum comparison, repeated Flyway runs, stock Docker build, readiness and task requests passed.

**Release note** — Set the application and telemetry names when adopting the starter. Keep one executable jar in the build output. Use `HTTP_PORT` for public access and update both the local database URL and Compose database name when renaming.

## Stack · Streamline Actions checkout and document family standards

Fetch only the tip of each starter in Actions. Keep full history for local development and preserve existing checkouts. Document expectations for Mobile and Microservices before reactivation.

**Checks** — Use the [release verification record](STACK-QUALITY.md) for exact local results and separately linked hosted baselines. Stack integration jobs use the checked-out default branches. Rerun against the actual approved revisions before tagging.

**Release note** — The active catalog, shared packages and support policy are unchanged. The nine container publishers release through approved version tags. For Astro, build the static site and deploy its output to the chosen host. Astro has no container publishing workflow. Keep a verified backup and the previous image digest. Rehearse restoration before switching traffic. Reuse the upgraded database during rollback only after verifying schema compatibility.
