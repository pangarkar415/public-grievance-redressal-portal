-- Add location_address column for free-text location input (run once if you already have complaints table)
USE grievance_db;

ALTER TABLE complaints ADD COLUMN location_address VARCHAR(255) NULL;
