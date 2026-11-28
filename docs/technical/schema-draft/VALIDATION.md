# ARCH-01 validation results
2026-11-28 — user-provided Windows PowerShell transcript, branch docs/project-foundation at validation harness baseline 4852671.
- PostgreSQL 17 container healthy; pnpm 11.9.0 installation succeeded.
- Prisma 7.10.1 validate PASS; client generation PASS (361 ms).
- Initial generated DDL and all custom SQL constraints applied successfully.
- Sequential negative smoke tests PASS: duplicate active timer, mutually exclusive deadline, parentless attachment.
- Installed pg 8.23.1, TypeScript 5.9.3, @types/node 24.19.4.
- This is not a tracked Prisma migration history, populated migration, concurrency test, service authorization test or production readiness result. Lockfile not yet committed. Next: concurrent database invariants and tenant FK tests.

## Second local run — 2026-11-28
User-provided PowerShell transcript at efd53ce: Prisma validate PASS, client generation PASS (686 ms), clean DDL and custom constraints PASS, three sequential smoke checks PASS.
All DB-01–DB-09 passed: global timer race, owner uniqueness race, conditional invitation consumption, cross-team grant/assignment rejection, foreign status rejection, transactional message sequencing, cursor FK, multiple attachment parents rejection, rollback.
Accept the tested schema as the initial physical baseline. This does not establish complete service authorization, owner transfer, invitation redemption with membership creation, cursor monotonicity, populated migration or production readiness. Carry these gates into implementation. Tracked initial migration and lockfile remain pending.
