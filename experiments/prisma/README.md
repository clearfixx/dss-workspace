# EXP-01 — Prisma evaluation

Compare pinned Prisma 7 and 8 releases against PostgreSQL 17, using separate disposable databases and identical fixtures. No production credentials or data. Do not merge experimental dependencies into main.

Acceptance: migrations preserve existing data; team and owner creation and project/status creation are atomic; restricted project queries exclude unauthorized members; task reorder is transactional; concurrent timer starts permit exactly one active timer per user; session token hashes are unique and revoked sessions are rejected; concurrent increments do not lose updates. Record exact versions, test output, application code size, raw SQL and workarounds. A failed setup is not an ORM capability failure.

Status: protocol only; executable tests and CI pending. Prisma 8 is not approved for production until compatibility and release stability are verified.
