BEGIN;
CREATE TABLE admin_users(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,username text UNIQUE NOT NULL,password_hash text NOT NULL,active boolean NOT NULL DEFAULT true);
CREATE TABLE admin_sessions(token_hash text PRIMARY KEY,admin_id bigint NOT NULL REFERENCES admin_users ON DELETE CASCADE,expires_at timestamptz NOT NULL);
CREATE INDEX admin_sessions_expiry ON admin_sessions(expires_at);
COMMIT;
