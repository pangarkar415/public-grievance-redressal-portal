-- Add password-reset columns (run once if you already have a users table without them)
USE grievance_db;

ALTER TABLE users
  ADD COLUMN reset_password_token VARCHAR(255) NULL,
  ADD COLUMN reset_password_expires DATETIME NULL;
