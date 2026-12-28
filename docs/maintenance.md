# Keeping Stack maintainable

**Phase 5 review branches · Release on hold · 28 December 2026**

## Resume here

**Done** · Phase 1 mapped the ten active starters to [family standards](../STANDARDS.md) and recorded reactivation gaps. Separate standards and maintenance reviews distinguished application behavior, shared conformance and release rehearsals. No new CI jobs, dependencies or support promises were introduced.

**Phase 2** · [All ten candidates](../STACK-QUALITY.md#phase-2-stabilization) matched their local patches. All ten stock production builds and starter smoke scripts passed. The [runtime review](../STACK-QUALITY.md#runtime-image-review) found fixable high or critical rows in seven images and a missing stylesheet on TanStack Start. All five connected production pairs passed with the recorded follow-ups. Django settings, the Go warning, Angular cold starts and three cold and warm NestJS migration builds are recorded. All nine shared packages remain unchanged.

**Phase 3** · [Measurements and verification](../STACK-QUALITY.md#phase-3-simplification) cover checkout, setup, feedback time, runner minutes, retries and dependency fixes. Stack uses shallow starter clones on Actions. Five frontend jobs defer Chromium until static checks pass. The six Node security jobs validate frozen lockfiles without installing the dependency tree. Regular CI retains full installs and all coverage checks. The three shared consumer suites and five pairs remain required.

**Phase 4** · [Local verification](../STACK-QUALITY.md#phase-4-alignment) covers five rejected-update and recovery rehearsals, four keyboard journeys through real outages and Astro without JavaScript. Stack and Astro have `stack/phase-4` review branches based on the Phase 3 review commits. The other nine starters have no Phase 4 changes.

**Phase 5** · [Embrace the ecosystem](../STACK-QUALITY.md#phase-5-ecosystem-review) compares all ten starters. Stack, NestJS and Angular have `stack/phase-5` review branches. Nest uses framework error grouping and keeps strict field validation. Angular uses stable Query hydration and a live browser health check. Keep the other eight [tool choices](../STACK-QUALITY.md#choosing-an-opinionated-starting-point).

**Try the review branches** · Use `stack/portable-web` for Stack and the five frontends, `stack/phase-5` for NestJS and `stack/phase-3` for the other four monoliths. The [catalog launcher](../README.md) uses the checked-out branches. Install the starter dependencies first.

1. Run `node scripts/pair-check.mjs angular nest` from Stack. It writes a sample task, checks validation and stops the services.
2. Run `node scripts/dev.mjs angular nest`. In [Swagger UI](http://localhost:3001/docs), open `POST /api/v1/tasks`, choose **Try it out** and **Execute**. Paste the returned `data.id` into `GET /api/v1/tasks/{id}`. Try a title of three spaces to see the 422 response. Read the list through the [frontend proxy](http://localhost:3000/api/v1/tasks). The home page shows app health.
3. Press Ctrl+C and run `node scripts/dev.mjs next nest`. Open the proxy again to see the same task through Next.js. Each backend has its own development volumes.
4. Stop the pair before running Astro separately with `pnpm --dir astro-template-fullstack dev`. Disable JavaScript and reload to check the static content.

**Next decision** · Review [Swagger parity](../STACK-QUALITY.md#swagger-parity), the [web cleanup](../STACK-QUALITY.md#web-hosting-cleanup) and Phase 4 and 5 changes before promotion. Land the five backend changes before enabling Stack’s [browser check](../STANDARDS.md#verification) against default branches. Once the new Stack action is approved, update the five monolith pins and verify hosted CI. Start release review with Spring Boot’s runtime dependencies and TanStack’s stylesheet correction. Verify downstream production commands without npm or npx. Monitor the remaining Astro and Debian findings. Rebuild and rescan the selected revisions.

**Waiting on** · The 30 successful hosted checks cover the original main commits. Branch pushes alone do not trigger the PR checks. Opening PRs requires approval. Use matched runner data before claiming hosted savings. The [tagged upgrade rehearsal](../ROADMAP.md) still needs a Next.js tag containing `e69b6fa` and a matching approved API.

**Next family** · **Phase 6 · Restore Mobile** starts with Expo when a real project needs it and reactivation is approved. First assess the retired workflow references, the override inventory and the cost of fast checks versus native runs. **Phase 7 · Restore Microservices** follows separately. Both families remain Inactive.

> Resume Stack from docs/maintenance.md. Read the linked evidence, check what changed and pick up the first unfinished item. Preserve independent repositories and the nine shared packages. Update this checkpoint with the next action and remaining decisions.

The coordinator replaces this checkpoint after each milestone or handoff. Finish one family at a time. Review both the engineering requirement and its maintenance cost before changing multiple repositories.

## Evidence by family

### Web

The four server-rendered starters use a removable typed task form for the [keyboard and outage exercise](../STACK-QUALITY.md#browser-adoption). Keep the default home independent of an API. The [shared browser check](../conformance/web/run.mjs) exercises health responses. The [pair checks](../scripts/pair-check.mjs) exercise task requests and correlation. Repeat the browser exercise when changing forms, data fetching or proxy behavior.

Astro has no task API. Run its Playwright smoke suite and repeat the [no-JavaScript walkthrough](../STACK-QUALITY.md#static-astro-output) against the production export after content or rendering changes.

### Monoliths

All five use PostgreSQL and Redis with shared [schema](../conformance/backend/document.mjs) and [behavior](../conformance/backend/behavior.mjs) checks. [Phase 4](../STACK-QUALITY.md#rejected-updates-and-recovery) covers rejected updates, real migrations, idle shutdown and isolated restore. Keep real database checks even where unit tests use metadata, substituted dependencies or H2. Exercise transaction rollback for actual multi-write operations and in-flight draining where promised. Verify rollback against a compatible previous release separately.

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
5. **Embrace the ecosystem** · Compare the same working feature using framework defaults, official tools and maintained integrations. Adopt changes that remove application code and preserve behavior. Verify the affected starter, security gates and connected path. Record reasons to keep the rest.
6. **Restore Mobile** · Start with Expo. Compare fast PR checks and exports with native runs on relevant changes, scheduled journeys and both platforms before release. Demonstrate repeatable execution, useful failure logs and acceptable cost.
7. **Restore Microservices** · Start with one broker and NestJS ↔ FastAPI. Add Spring after the shared tests are reliable. Keep per-service checks independent and broader interoperability runs targeted.
8. **Sustain** · Use existing CI and update reports to identify the next intervention after time away. Remove duplicate work before introducing another tool.

Mobile and Microservices stay Inactive. Restore each family only when a real project needs it, its maintenance is sustainable and reactivation is approved. Ask before support or framework changes, publishing, pushing, opening PRs, merging, deploying externally or destructive work.
