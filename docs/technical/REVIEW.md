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
Original mockups and final SVG absent. Physical schema, exact API contracts, deployment provider and test implementation not yet available. No runtime tests performed. Do not mark implementation complete. Design and development text cross-check completed. Visual fidelity cannot be verified without original assets.

## Design and development cross-check
- Brand palette, 4px radius, Inter/Lucide, light/dark and restrained flat styling agree across design and agent instructions.
- App Shell dimensions are consistent; 56px collapsed width and 45/55 auth split remain proposals. Mobile breakpoints and semantic neutral tokens are implementation details, not frozen values.
- All 16 screens appear in the inventory and functional scope; original images and canonical logo remain missing. No visual acceptance claimed.
- Roadmap covers v1.0 and separates v1.1. DOC-02 is a review gate before ARCH-01; runtime checks only become executable after INIT-01.
- README and changelog must continue to distinguish approved design from implemented software.
- AGENTS.md requires approved scope, tenant isolation, actual test reporting and merge approval; no conflict with ADRs.
## Final approval package
Approve or revise the ten proposals in the table above. For session rotation, proposed policy: rotate current session on authentication or explicit privilege elevation; authorization changes take effect for every device immediately via DB-backed checks, without forcing unrelated devices to log out. Password change/reset still revokes all sessions. Clarify that baseline Contributor cannot be reduced by Viewer grant (no explicit deny).
After approval, synchronize product/access/auth/database documents, then review physical schema in ARCH-01. Missing graphics block visual acceptance, not backend architecture review. No merge without approval.
