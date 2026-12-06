BEGIN;

-- One-time links for setting a password by email.
-- The administrator sends a link to the address stored for the account; the person opens it
-- and chooses the password. Nobody else ever sees that password.
-- Only a SHA-256 hash of the link token is stored, so a copy of this table cannot be used to sign in.
-- A link works once and for 30 minutes (PASSWORD_LINK_MINUTES on the server).
CREATE TABLE IF NOT EXISTS portal_password_links (
    token_hash  text        PRIMARY KEY CHECK (token_hash ~ '^[a-f0-9]{64}$'),
    username    text        NOT NULL,
    sent_to     text        NOT NULL,
    created_by  text        NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now(),
    expires_at  timestamptz NOT NULL,
    used_at     timestamptz,
    CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS portal_password_links_user ON portal_password_links(username);

-- Same protection as the other portal tables: only the Express API reads it.
ALTER TABLE portal_password_links ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON portal_password_links FROM PUBLIC;
DO $$
DECLARE client_role text;
BEGIN
    FOR client_role IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated') LOOP
        EXECUTE format('REVOKE ALL ON portal_password_links FROM %I', client_role);
    END LOOP;
END;
$$;

COMMIT;
