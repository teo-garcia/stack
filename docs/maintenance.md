# Keeping Stack maintainable

**Phase 3 complete · Review branches · Release on hold · 28 December 2026**

## Resume here

**Done** · Phase 1 mapped the ten active starters to [family standards](../STANDARDS.md) and recorded reactivation gaps. Separate standards and maintenance reviews distinguished application behavior, shared conformance and release rehearsals. No new CI jobs, dependencies or support promises were introduced.

**Phase 2** · [All ten candidates](../STACK-QUALITY.md#phase-2-stabilization) matched their local patches. All ten stock production builds and starter smoke scripts passed. The [runtime review](../STACK-QUALITY.md#runtime-image-review) found fixable high or critical rows in seven images and a missing stylesheet on TanStack Start. All five connected production pairs passed with the recorded follow-ups. Django settings, the Go warning, Angular cold starts and three cold and warm NestJS migration builds are recorded. All nine shared packages remain unchanged.

**Phase 3** · [Measurements and verification](../STACK-QUALITY.md#phase-3-simplification) cover checkout, setup, feedback time, runner minutes, retries and dependency fixes. Stack uses shallow starter clones on Actions. Five frontend jobs defer Chromium until static checks pass. The six Node security jobs validate frozen lockfiles without installing the dependency tree. Regular CI retains full installs and all coverage checks. The three shared consumer suites and five pairs remain required.

**Next decision** · Review the `stack/phase-3` branches before merging or releasing. Start with Spring Boot’s runtime dependencies and TanStack’s stylesheet correction. Verify that downstream Node production commands need neither npm nor npx. Monitor the remaining Astro and Debian findings. Rebuild and rescan the selected revisions.

**Waiting on** · The 30 successful hosted checks cover the original main commits. Branch pushes alone do not trigger the PR checks. Opening PRs requires approval. Use matched runner data before claiming hosted savings. The [tagged upgrade rehearsal](../ROADMAP.md) still needs a Next.js tag containing `e69b6fa` and a matching approved API.

**Phase 4** · Start with the shared rejected-update check. Record the saved task, attempt an invalid update and read it back before deletion. Assert that every stored field is unchanged. Prove the test catches a server that writes on rejection, then check each monolith.

> Resume Stack from docs/maintenance.md. Read the linked evidence, check what changed and pick up the first unfinished item. Preserve independent repositories and the nine shared packages. Update this checkpoint with the next action and remaining decisions.

The coordinator replaces this checkpoint after each milestone or handoff. Finish one family at a time. Review both the engineering requirement and its maintenance cost before changing multiple repositories.

## Phase 1 evidence map

The [candidate record](../STACK-QUALITY.md#candidate-revisions) identifies the exact local inputs. All ten had a fresh setup, project checks, production builds and smoke checks. The [delivery check](../conformance/delivery/check.mjs) covers workflow policy. Independently renaming or removing a feature and proving a later upgrade are separate adoption exercises. Only the Next.js and NestJS pair has the full local upgrade and recovery rehearsal here.

### Web

All five have local `e2e/smoke.spec.ts` checks for home and 404 accessibility in both themes. Their CI uses the shared [browser check](../conformance/web/run.mjs), which simulates slow and failed **health** responses. The [five pair checks](../scripts/pair-check.mjs) exercise **task HTTP** calls. Neither demonstrates a keyboard user correcting a field error or retrying after an outage. Use a narrow viewport and keyboard in the existing browser walkthrough before adding another job.

| Starter | Evidence in that repository and the local release exercise | Missing demonstration |
| --- | --- | --- |
| Next.js | `app/lib/api/proxy.server.test.ts` checks an unset upstream. The standalone home loaded and the proxy returned 503. The Dispatch exercise covered field errors, creation, reload and restore. | Keep input during a failed submission, reconnect and retry once. |
| Astro | Static HTML remained useful without JavaScript. The production container smoke checks headers, assets, health and 404. The custom build verified origin and sitemap. | Serve the production artifact locally with JavaScript disabled when content or rendering changes. No task API applies. |
| React Router | `app/lib/server/proxy.test.ts` covers missing configuration. A hydrated form submitted through a route action and listed persisted data. | Rehearse field correction and retry in that form. |
| TanStack Start | `src/lib/api/proxy.server.test.ts` covers the disconnected path. The rendered board refreshed its typed query after a browser mutation. | Check empty and failed queries and a retry without a duplicate write. |
| Angular | `src/server.spec.ts` and `src/app/services/tasks.service.spec.ts` cover the unset API. Host checks, prerendered HTML and the Gin pair passed separately. | Demonstrate the complete hydrated form journey and recovery. A listening port alone cannot prove rendering. |

### Monoliths

All five CI definitions use PostgreSQL and Redis with shared [schema](../conformance/backend/document.mjs) and [behavior](../conformance/backend/behavior.mjs) checks. These cover validation, pagination, correlation, dependency failure and recovery. The rejected PATCH test currently checks the error then deletes the record. Read it back before deletion to prove the original values survived. Treat this as a single shared follow-up. Exercise application rollback only for real multi-write operations.

| Starter | Existing evidence | Remaining boundary |
| --- | --- | --- |
| NestJS | CI applies the migration image twice. `src/bootstrap.spec.ts` covers telemetry flush. The compatible restore and code rollback passed locally. | Closing the fixture does not exercise a production termination signal. |
| FastAPI | CI uses Alembic. `tests/conftest.py` creates tables from metadata and substitutes Redis for unit tests. | Retain real migration and outage checks. Exercise bounded shutdown and restore separately. |
| Django | `tests/test_health.py` covers TLS and liveness. The candidate enforces deployment warnings and passed two migration runs. | Check production stop and restore. Rotate copied development keys as described in the release draft. |
| Gin | CI checks an existing row survives integration and coverage runs. `cmd/api/main.go` bounds shutdown. | Verify actual stop and restore. Fixture cleanup does not demonstrate application transaction rollback. |
| Spring Boot | The fast H2 suite disables Flyway. PostgreSQL CI and the renamed jar rehearsal exercise real migrations. | Keep PostgreSQL evidence for schema changes. Rehearse production stop and restore. |

### Inactive families

- **Mobile** · Expo’s native workflows still require the retired catalog and its mobile runner. Container and security workflows also reference it. Review the 32 overrides at `5efbde2`, then prove deep links, permissions, network recovery, resume and upgrade on both platforms before choosing a schedule.
- **Microservices**
  - **NestJS and FastAPI** · The archived orchestration tests both message directions with inline clients. Its broker test manually publishes a dead letter. Verify automatic exhaustion and replay against a persistent side effect with real consumers.
  - **Spring Boot** · Connection health falls short of cross-language exchange. Replace the retired security workflow reference and avoid logging the raw endpoint in `NatsConfig.java`. Test with a synthetic credential marker.
- **Other inactive repositories** · Adonis, Laravel Go, infrastructure and earlier libraries remain historical references. No checks or recurring maintenance are proposed for them.

## Keep the work easy to find

| Question | Home |
| --- | --- |
| What can I use? | [Catalog](../README.md) with Active and Inactive only |
| What must it do? | [Standards](../STANDARDS.md). Add family pages only when the detail warrants them. |
| How do I start, customize, ship and recover? | The starter’s own quick start and focused guides. Verify commands from a fresh copy. |
| What should an agent know? | Short repository-specific AGENTS.md. Prefer manifests for versions, regenerate derived files and update affected docs with behavior changes. |
| What comes next? | [Roadmap](../ROADMAP.md) for immediate priorities. Keep speculative ideas in the personal ideas workspace. |
| What happened? | CI results, release notes and Git history. Keep a decision near the affected code if future maintainers need its rationale. |

Use planning, implementation, review and verification as separate activities. Automate mechanical rules with existing tools. Write a reusable procedure only when repeated work justifies it. Keep one source of guidance across editors. When this plan is complete, move accepted expectations into the standards and retire the temporary checkpoint.

## Sequence and exit criteria

1. **Define** · Map the expectations above to evidence for all ten active starters and record gaps for the inactive families. Review missing checks, unnecessary requirements and documentation ownership before proposing edits.
2. **Stabilize** · Reconcile the [ten candidates](../RELEASE-NOTES.md) with hosted CI when PRs are approved. Follow the roadmap for the tagged upgrade, dependency fixes and comparable CI measurements. Recheck runtime image scans, Angular cold starts, Django shared configuration and the Go lint deprecation.
3. **Simplify** · Measure setup time, time to first actionable failure, runner minutes, retries and manual dependency fixes on equivalent revisions. Keep changes that reduce effort without losing coverage, security, five integration pairs or three shared consumer suites.
4. **Align** · Close verified gaps one repository at a time. Prove each change with a failing case and a passing check. Confirm the starter still works independently.
5. **Restore Mobile** · Start with Expo. Compare fast PR checks and exports with native runs on relevant changes, scheduled journeys and both platforms before release. Demonstrate repeatable execution, useful failure logs and acceptable cost.
6. **Restore Microservices** · Start with one broker and NestJS ↔ FastAPI. Add Spring after the shared tests are reliable. Keep per-service checks independent and broader interoperability runs targeted.
7. **Sustain** · Use existing CI and update reports to identify the next intervention after time away. Remove duplicate work before introducing another tool.

Mobile and Microservices stay Inactive. Restore each family only when a real project needs it, its maintenance is sustainable and reactivation is approved. Ask before support or framework changes, publishing, pushing, opening PRs, merging, deploying externally or destructive work.
