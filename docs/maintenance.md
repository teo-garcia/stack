# Keeping Stack maintainable

**Phase 6 · Restore Mobile**

## Resume here

**Done** · Phase 1 mapped the ten active starters to [family standards](../STANDARDS.md) and recorded reactivation gaps. Separate standards and maintenance reviews distinguished application behavior, shared conformance and release rehearsals. No new CI jobs, dependencies or support promises were introduced.

**Phase 2** · [All ten candidates](../STACK-QUALITY.md#phase-2-stabilization) matched their local patches. All ten stock production builds and starter smoke scripts passed. The [runtime review](../STACK-QUALITY.md#runtime-image-review) found fixable high or critical rows in seven images and a missing stylesheet on TanStack Start. All five connected production pairs passed with the recorded follow-ups. Django settings, the Go warning, Angular cold starts and three cold and warm NestJS migration builds are recorded. All nine shared packages remain unchanged.

**Phase 3** · [Measurements and verification](../STACK-QUALITY.md#phase-3-simplification) cover checkout, setup, feedback time, runner minutes, retries and dependency fixes. Stack uses shallow starter clones on Actions. Five frontend jobs defer Chromium until static checks pass. The six Node security jobs validate frozen lockfiles without installing the dependency tree. Regular CI retains full installs and all coverage checks. The three shared consumer suites and five pairs remain required.

**Phase 4** · [Local verification](../STACK-QUALITY.md#phase-4-alignment) covers five rejected-update and recovery rehearsals, four keyboard journeys through real outages and Astro without JavaScript. Stack and Astro carry the Phase 4 changes.

**Phase 5** · [Embrace the ecosystem](../STACK-QUALITY.md#phase-5-ecosystem-review) compares all ten starters. Nest uses framework error grouping and keeps strict field validation. Angular uses stable Query hydration and a live browser health check. Keep the other eight [tool choices](../STACK-QUALITY.md#choosing-an-opinionated-starting-point).

**Promotion** · [Ten reviewed PRs](../STACK-QUALITY.md#starter-promotion) passed 30 hosted workflows. The five monoliths use the reviewed Stack action to verify rejected edits, Swagger HTML and the OpenAPI schema. Stack’s five pair jobs exercise Swagger in Chromium. Use the linked PRs to check the merge state. The Stack matrix checks out each default branch, so confirm the selected revisions before using a run as release evidence.

**Try a pair** · The [catalog launcher](../README.md) uses the checked-out branches. Install the starter dependencies first.

1. Run `node scripts/pair-check.mjs angular nest` from Stack. It writes a sample task, checks validation and stops the services.
2. Run `node scripts/dev.mjs angular nest`. In [Swagger UI](http://localhost:3001/docs), open `POST /api/v1/tasks`, choose **Try it out** and **Execute**. Paste the returned `data.id` into `GET /api/v1/tasks/{id}`. Try a title of three spaces to see the 422 response. Read the list through the [frontend proxy](http://localhost:3000/api/v1/tasks). The home page shows app health.
3. Press Ctrl+C and run `node scripts/dev.mjs next nest`. Open the proxy again to see the same task through Next.js. Each backend has its own development volumes.
4. Stop the pair before running Astro separately with `pnpm --dir astro-template-fullstack dev`. Disable JavaScript and reload to check the static content.

**Next decision** · Review the five hosted pairs and three shared consumer suites before tagging. Check downstream Node launch commands and the actual publication digest. No tags, publishing or deployments are authorized by PR promotion. Keep the [tagged upgrade rehearsal](../ROADMAP.md) open until a Next.js tag contains `e69b6fa` and a matching API is approved.

**Phase 6** · [Expo](../STACK-QUALITY.md#restore-mobile) is the first active Mobile starter. Check native runs separately from the required PR checks. **Phase 7 · Restore Microservices** remains inactive and needs separate approval.

> Resume Stack from docs/maintenance.md. Read the linked evidence, check what changed and pick up the first unfinished item. Preserve independent repositories and the nine shared packages. Update this checkpoint with the next action and remaining decisions.

The coordinator replaces this checkpoint after each milestone or handoff. Finish one family at a time. Review both the engineering requirement and its maintenance cost before changing multiple repositories.

## Evidence by family

### Web

The four server-rendered starters use a removable typed task form for the [keyboard and outage exercise](../STACK-QUALITY.md#browser-adoption). Keep the default home independent of an API. The [shared browser check](../conformance/web/run.mjs) exercises health responses. The [pair checks](../scripts/pair-check.mjs) exercise task requests and correlation. Repeat the browser exercise when changing forms, data fetching or proxy behavior.

Astro has no task API. Run its Playwright smoke suite and repeat the [no-JavaScript walkthrough](../STACK-QUALITY.md#static-astro-output) against the production export after content or rendering changes.

### Monoliths

All five use PostgreSQL and Redis with shared [schema](../conformance/backend/document.mjs) and [behavior](../conformance/backend/behavior.mjs) checks. [Phase 4](../STACK-QUALITY.md#rejected-updates-and-recovery) covers rejected updates, real migrations, idle shutdown and isolated restore. Keep real database checks even where unit tests use metadata, substituted dependencies or H2. Exercise transaction rollback for actual multi-write operations and in-flight draining where promised. Verify rollback against a compatible previous release separately.

### Mobile

Run `node scripts/checkout.mjs expo` and follow the starter README. Use React Native styles and the system palette. Keep SDK upgrades grouped. Review dependency overrides with Expo Doctor, tooling tests and both native builds. Run [Native conformance](https://github.com/teo-garcia/expo-template-mobile/actions/workflows/native-conformance.yml) on the release revision. Follow the [mobile standards](../STANDARDS.md#mobile) before distribution.

### Inactive families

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

1. **Define** · Map the expectations above to evidence for each active starter and record gaps for the inactive families. Review missing checks, unnecessary requirements and documentation ownership before proposing edits.
2. **Stabilize** · Reconcile the [ten candidates](../RELEASE-NOTES.md) with hosted CI when PRs are approved. Follow the roadmap for the tagged upgrade, dependency fixes and comparable CI measurements. Recheck runtime image scans, Angular cold starts, Django shared configuration and the Go lint deprecation.
3. **Simplify** · Measure setup time, time to first actionable failure, runner minutes, retries and manual dependency fixes on equivalent revisions. Keep changes that reduce effort without losing coverage, security, five integration pairs or three shared consumer suites.
4. **Align** · Close verified gaps one repository at a time. Prove each change with a failing case and a passing check. Confirm the starter still works independently.
5. **Embrace the ecosystem** · Compare the same working feature using framework defaults, official tools and maintained integrations. Adopt changes that remove application code and preserve behavior. Verify the affected starter, security gates and connected path. Record reasons to keep the rest.
6. **Restore Mobile** · Start with Expo. Compare fast PR checks and exports with native runs on relevant changes, scheduled journeys and both platforms before release. Demonstrate repeatable execution, useful failure logs and acceptable cost.
7. **Restore Microservices** · Start with one broker and NestJS ↔ FastAPI. Add Spring after the shared tests are reliable. Keep per-service checks independent and broader interoperability runs targeted.
8. **Sustain** · Use existing CI and update reports to identify the next intervention after time away. Remove duplicate work before introducing another tool.

Microservices stay Inactive. Restore this family only when a real project needs it, its maintenance is sustainable and reactivation is approved. Ask before support or framework changes, publishing, pushing, opening PRs, merging, deploying externally or destructive work.
