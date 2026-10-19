ALTER TABLE users
    ADD COLUMN reset_password_token_hash CHAR(64) NULL,
    ADD COLUMN reset_password_expires_at DATETIME NULL;
