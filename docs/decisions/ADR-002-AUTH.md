# ADR-002 — Database Sessions
Accepted 2026-11-27. PostgreSQL-backed opaque sessions + HttpOnly cookie + CSRF. Прості відкликання, керування пристроями, серверне джерело істини, без refresh rotation та Redis. Компроміс: DB lookup, CSRF та same-origin routing. Деталі: ../technical/AUTH_SECURITY.md. JWT та зовнішній Auth Service не потрібні для v1.0.
