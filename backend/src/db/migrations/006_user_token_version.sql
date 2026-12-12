-- incremented on logout and password change so previously issued tokens stop working
ALTER TABLE users ADD COLUMN token_version INT NOT NULL DEFAULT 0;
