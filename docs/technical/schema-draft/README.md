# ARCH-01 validation harness
Windows PowerShell, Node 24, pnpm 11.9.0, Docker Compose. From this directory run:
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\run-local.ps1
```
Uses a dedicated disposable PostgreSQL 17 service on loopback port 55433, project dss-schema-validation. **Every run resets its public schema.** Never point at production. The runner validates and generates Prisma Client, generates initial DDL, applies custom SQL constraints, then runs three sequential negative SQL smoke tests. The runner then executes concurrency.mjs (DB-01–DB-09), using separate PostgreSQL connections and a transaction start barrier. Tests leave disposable fixtures until the next reset. Invitation consumption and message sequencing test candidate SQL protocols, not implemented NestJS services. Migration preservation and application authorization remain untested. Generated files are ignored; lockfile should be reviewed and committed after first successful installation. Stop with docker compose -p dss-schema-validation down. No successful run claimed until actual output is reviewed.
