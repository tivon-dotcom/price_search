-- Seed default admin user
-- This will insert or update the default admin credentials.
-- Note: password_hash currently stores plaintext to match existing fallback logic.

INSERT INTO admins (username, password_hash)
VALUES ('admin', 'Admin#2025')
ON CONFLICT (username)
DO UPDATE SET password_hash = EXCLUDED.password_hash;
