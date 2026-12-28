# Roadmap

**Start here** · [Resume maintenance](docs/maintenance.md). The [family standards](STANDARDS.md) describe expected behavior. The plan links each family to verification evidence.

## Release follow-ups

1. **Review [production fixes](STACK-QUALITY.md#runtime-image-review) before promotion.** Prioritize Spring Boot’s critical findings and the missing TanStack stylesheet. Check Alpine package versions on rebuild and confirm consumers can run without npm and npx in Node production containers. Keep changes independent.
2. **Review [dependency fixes](STACK-QUALITY.md#dependency-trials) separately.** Recheck the NestJS telemetry and React Router deployment paths on the proposed release revisions. Remove the scoped AJV override when the Vercel parser permits it. Follow compatible SVGO updates with asset checks.
3. **Rehearse the next tagged upgrade.** When a Next.js tag includes `e69b6fa`, rerun Dispatch against the matching approved API version. Compare request IDs in headers, bodies and logs after restoring the backup.
4. **Check Phase 3 on equivalent runners.** Measure [checkout, failure feedback and audit setup](STACK-QUALITY.md#phase-3-simplification) on the review branches. Preserve the existing gates. Continue tracking Gin checks, NestJS migration builds and Angular coverage.
5. **Roll out [Phase 4](STACK-QUALITY.md#phase-4-alignment) after review.** Publish Stack before updating the five backend action pins. Verify the rejected-update check in each monolith’s CI. Review Astro’s static output independently.
6. **Review [Phase 5](STACK-QUALITY.md#phase-5-ecosystem-review) independently.** Verify the NestJS 422 responses and Angular server hydration on the candidate branches. Keep the remaining eight starter choices. Reproduce the Spring Boot rate limiter rollover under concurrency before deciding on a change.

**Restore Mobile** and **Restore Microservices** remain separate future goals. See the [reactivation criteria](docs/maintenance.md#inactive-families).

See [Stack quality](STACK-QUALITY.md) for local verification and [release drafts](RELEASE-NOTES.md) for the independent changes.

Keep new starters and infrastructure inactive until a real project needs them. Preserve shared packages for consumers outside this catalog.
