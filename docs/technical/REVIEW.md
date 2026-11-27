# DOC-02 — Foundation review
2026-11-27. Review of product access, functional requirements, auth, architecture, logical database and README. No change to frozen stack or v1.0 scope.
## Required clarifications before ARCH-01
The following are proposals, not approved product decisions:
| Topic | Recommended rule |
|---|---|
| Team project baseline | Contributor for active members; Manager only explicit grant; Viewer cannot lower baseline |
| Invitations | Single-use expiring token; atomic consumption; revoke unused tokens |
| Membership removal | End membership, revoke grants/group membership, unassign open tasks and stop affected active timer atomically; preserve history; rejoin does not restore old grants |
| DM scope | Within a shared active team, no cross-team leakage |
| Message unread | Per-user conversation read cursor; server ordering |
| Archived project | Stop active timers before archive; reject mutations until restored |
| Attachments | Explicit parent FK, exactly one parent, tenant consistency; quota reservation and orphan cleanup |
| Owner invariant | At most one owner via DB constraint; at least one via transactional creation/transfer and deletion guard |
| Deadline | Neither or exactly one of date-only and timestamp; date-only displayed without timezone shift |
| Session privilege changes | Revalidate permissions immediately; never rely on cached role; clarify token rotation behavior across devices |
## Acceptance matrix
- Auth: expired/revoked sessions, CSRF missing/invalid, wrong origin, reset replay, password change revocation.
- Access: direct/group grants, maximum role, restricted owner without grant, cross-tenant IDs, membership removal, search and attachment authorization, realtime room eviction.
- Tasks: invalid status/project, concurrent reorder, archived writes, assignment outside authorized membership.
- Timer: concurrent start across teams, stop retry, reload and reconnect, access removal.
- Storage: size/type/count/quota, concurrent uploads, unauthorized download, failure cleanup.
- Messaging: participant authorization, reply scope, deleted message tombstone, unread cursor, reconnect.
- Database: clean migration, populated migration, constraints, backup/restore.
## Review limitations
Original mockups and final SVG absent. Physical schema, exact API contracts, deployment provider and test implementation not yet available. No runtime tests performed. Do not mark implementation complete. Remaining design and development documents require final cross-check before merge.
