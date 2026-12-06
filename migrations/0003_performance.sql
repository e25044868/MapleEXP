-- Additive only. Keep existing indexes for rollback compatibility.
CREATE INDEX IF NOT EXISTS feedback_ts_id ON feedback(ts DESC,id DESC);
CREATE INDEX IF NOT EXISTS feedback_public_ts_id ON feedback(published,ts DESC,id DESC);
CREATE INDEX IF NOT EXISTS accounts_created_id ON accounts(created DESC,id DESC);
