# Roadmap

1. **Prove recovery.** Rehearse Next.js and NestJS locally with TLS, mounted test secrets, migrations, backup, restore and rollback. Record the image digests and verify restored rows.
2. **Test an upgrade.** Copy and rename a starter, customize one feature and apply a later fix from release notes. Verify the customization survives.
3. **Keep checks useful.** Measure time to the first failure and total runner use. Exercise contract drift and broken builds before changing any checks.

Keep new starters and infrastructure inactive until a real project needs them. Preserve shared packages for consumers outside this catalog.
