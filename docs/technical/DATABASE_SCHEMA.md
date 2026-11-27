# Database design v1.0
Логічна модель для review, не готова Prisma schema. PostgreSQL 17; FK, unique, check constraints, транзакції. Ідентифікатори та точні referential actions визначити при schema review.
| Entity | Fields / relationships |
|---|---|
| User | id, unique normalized email, passwordHash, verifiedAt, profile/preferences |
| Session | id, userId, unique tokenHash, userAgent, createdAt, lastActivityAt, expiresAt, revokedAt |
| EmailVerification / PasswordReset | userId, unique tokenHash, expiresAt, consumedAt |
| Team | id, name, owner membership invariant |
| Membership | teamId, userId, role, joinedAt, endedAt; unique team/user |
| Group / GroupMember | teamId, name; groupId, membershipId unique |
| Invitation | teamId, tokenHash, expiresAt, revokedAt, creator, consumption state |
| Project | teamId, name, visibility, archivedAt |
| ProjectUserGrant / ProjectGroupGrant | projectId, membershipId or groupId, role; unique pair |
| Status | projectId, name, position |
| Label / TaskLabel | projectId, name; taskId, labelId |
| Task | projectId, statusId, authorId, assigneeId, title, description, priority, position, dueDate or dueAt, archivedAt |
| Comment | taskId, authorId, body, timestamps |
| PinnedTask | userId, taskId unique pair |
| TimeEntry | userId, taskId, startedAt, endedAt nullable |
| Conversation / Participant | team/project or DM scope, authorized participants; per-user read cursor |
| Message | conversationId, authorId, replyToId, body, editedAt, deletedAt |
| Notification | recipientId, teamId, type, target, readAt, createdAt |
| Attachment | teamId, uploaderId, storageKey unique, originalName, MIME, bytes, exactly one explicit parent FK |
| Activity | actorId, teamId, action, target, timestamp, safe metadata |
## Invariants
Один Owner на команду: transfer атомарний; заборонити orphan team. Один активний TimeEntry на user через partial unique index WHERE endedAt IS NULL (SQL migration за потреби); endedAt >= startedAt. Усі project/status/task/label/group/grant зв'язки мають належати відповідному tenant; composite FK або еквівалентні DB constraints плюс service validation. Не видаляти історію при завершенні membership. Архівований project read-only. Quota storage перевіряється конкурентно без перевищення.
UTC timestamptz, date-only deadline через date; взаємну виключність dueDate/dueAt перевірити. Session lookup за tokenHash; expiry/revocation у DB predicates.
## Index plan
Membership(userId,teamId), grants by subject/project, Task(projectId,statusId,position), Task(assigneeId,dueDate), Comment(taskId,createdAt), TimeEntry(userId,startedAt), Message(conversationId,createdAt), Notification(recipientId,readAt,createdAt), Attachment(teamId), Session(userId,expiresAt). Остаточні індекси за фактичними query patterns; не дублювати unique indexes.
## Review gates
R-01—R-10 затверджено: Contributor baseline, single-use invites, atomic membership termination and timer stop, team-scoped DM, per-user read cursor, stop timers before archive, exactly one attachment parent, single Owner, mutually exclusive deadline types, immediate permission revalidation. ARCH-01 визначає фізичні FK, retention/delete cascades, ordering strategy, identifiers, exact column types. Міграції тестувати на чистій та наповненій БД; backup/restore перед production. Не реалізовувати v1.1 schema наперед.
