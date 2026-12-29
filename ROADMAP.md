# Roadmap

**Start here** · [Resume maintenance](docs/maintenance.md). The [family standards](STANDARDS.md) describe expected behavior. The plan links each family to verification evidence.

## Release follow-ups

1. **Verify release artifacts.** Use the [reviewed candidates](STACK-QUALITY.md#starter-promotion). Confirm downstream Node production commands work without npm or npx. Scan the rebuilt publication digest and verify TanStack styling before rollout. Track remaining dependency advisories separately.
2. **Rehearse the next tagged upgrade.** When a Next.js tag includes `e69b6fa`, rerun Dispatch against the matching approved API version. Compare request IDs in headers, bodies and logs after restoring the backup.
3. **Measure comparable CI runs.** Compare [checkout, feedback time and audit setup](STACK-QUALITY.md#phase-3-simplification) on equivalent runners. Preserve the existing gates. Track Gin checks, NestJS migration builds and Angular coverage.
4. **Reproduce the Spring Boot rate limiter rollover under concurrency** before deciding on a change. Keep the other [ecosystem decisions](STACK-QUALITY.md#phase-5-ecosystem-review) until new evidence warrants a review.

[Expo](STANDARDS.md#mobile) is active. Compare time to the required checks separately from installed builds. [Restore Microservices](docs/maintenance.md#inactive-families) remains a separate decision.

See [Stack quality](STACK-QUALITY.md) for local verification and [release drafts](RELEASE-NOTES.md) for the independent changes.

Keep new starters and infrastructure inactive until a real project needs them. Preserve shared packages for consumers outside this catalog.
