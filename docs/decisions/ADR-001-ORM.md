# ADR-001 — Prisma 7
Accepted 2026-11-27. Prisma 7.10.1 + PostgreSQL 17. Experiment branch experiment/prisma-8 збережено, не merge.
EXP-03: v7 passed, v8 CLI 8.0.0-rc.36 / ORM rc.25 failed tested increment syntax (integer received object). Це не доказ відсутності іншого API. Обидві пройшли початкові міграції, транзакції, rollback, timer uniqueness, session revocation. v8 access через кілька запитів, expiry частково JS.
300 sequential measurements per operation, 20 warmups, small local fixtures:
| Operation | v7 p50/p95 ms | v8 p50/p95 ms | v7/v8 ops/s |
|---|---|---|---|
| Read | 1.27/1.92 | 1.58/2.13 | 733.19/607.06 |
| Update | 4.35/6.28 | 4.77/6.64 | 216.87/199.93 |
| Transaction | 8.06/11.88 | 8.46/16.62 | 117.28/102.30 |
Не узагальнювати на production: один локальний запуск, без load test, group/restricted, migration preservation та static typing не завершено. Вибір через стабільність, знайомий API, простоту, відсутність продемонстрованої переваги RC. Переглянути після stable v8 за потреби.
