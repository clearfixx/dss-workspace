-- ARCH-01 draft. Append to generated migration only after schema validation.
CREATE UNIQUE INDEX membership_one_active_owner
ON membership (team_id) WHERE role = 'OWNER' AND ended_at IS NULL;

CREATE UNIQUE INDEX time_entry_one_active_per_user
ON time_entry (user_id) WHERE ended_at IS NULL;

ALTER TABLE time_entry ADD CONSTRAINT time_entry_valid_interval
CHECK (ended_at IS NULL OR ended_at >= started_at);

ALTER TABLE task ADD CONSTRAINT task_deadline_exclusive
CHECK (due_date IS NULL OR due_at IS NULL);

ALTER TABLE task ADD CONSTRAINT task_position_nonnegative CHECK (position >= 0);
ALTER TABLE status ADD CONSTRAINT status_position_nonnegative CHECK (position >= 0);

ALTER TABLE session ADD CONSTRAINT session_valid_expiry
CHECK (expires_at > created_at AND last_activity_at >= created_at);

ALTER TABLE invitation ADD CONSTRAINT invitation_valid_expiry
CHECK (expires_at > created_at);

ALTER TABLE account_token ADD CONSTRAINT account_token_valid_expiry
CHECK (expires_at > created_at);

-- Partial owner index enforces at most one, not at least one.
-- Active membership, grants, archive guards and transactional lock order
-- remain service responsibilities. Do not execute independently of migration.

ALTER TABLE conversation ADD CONSTRAINT conversation_scope CHECK (
 (kind = 'TEAM' AND project_id IS NULL AND dm_low_id IS NULL AND dm_high_id IS NULL)
 OR (kind = 'PROJECT' AND project_id IS NOT NULL AND dm_low_id IS NULL AND dm_high_id IS NULL)
 OR (kind = 'DM' AND project_id IS NULL AND dm_low_id IS NOT NULL AND dm_high_id IS NOT NULL AND dm_low_id < dm_high_id)
);
CREATE UNIQUE INDEX conversation_one_team ON conversation(team_id) WHERE kind = 'TEAM';
CREATE UNIQUE INDEX conversation_one_project ON conversation(project_id) WHERE kind = 'PROJECT';
CREATE UNIQUE INDEX conversation_one_dm ON conversation(team_id, dm_low_id, dm_high_id) WHERE kind = 'DM';
ALTER TABLE conversation ADD CONSTRAINT conversation_sequence_nonnegative CHECK (next_sequence >= 0);
ALTER TABLE message ADD CONSTRAINT message_sequence_positive CHECK (sequence > 0);
ALTER TABLE message ADD CONSTRAINT message_tombstone CHECK (deleted_at IS NULL OR body IS NULL);
ALTER TABLE attachment ADD CONSTRAINT attachment_one_parent CHECK (num_nonnulls(task_id, comment_id, message_id) = 1);
ALTER TABLE attachment ADD CONSTRAINT attachment_size_positive CHECK (size_bytes > 0);
