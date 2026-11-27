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
