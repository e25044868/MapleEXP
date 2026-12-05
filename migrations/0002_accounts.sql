CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, verifier TEXT NOT NULL, recovery TEXT NOT NULL, created INTEGER NOT NULL, policy INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS account_sessions(token TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS account_sessions_expiry ON account_sessions(expires);
CREATE INDEX IF NOT EXISTS account_sessions_owner ON account_sessions(account_id);
CREATE TABLE IF NOT EXISTS saved_records(account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, id TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('trial','party')), payload TEXT NOT NULL, saved INTEGER NOT NULL, PRIMARY KEY(account_id,id));
CREATE INDEX IF NOT EXISTS saved_records_owner_kind ON saved_records(account_id,kind);
