-- ============================================
-- Public Grievance Complaint System - MySQL Schema
-- Run this in your MySQL server to create tables
-- Kept in sync with Grivence-backend/models/*.js — if you add a field to a
-- model, add it here too.
-- ============================================

CREATE DATABASE IF NOT EXISTS grievance_db;
USE grievance_db;

-- --------------------------------------------
-- 1. USERS (login & register)
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('CITIZEN','ADMIN','SUPERADMIN') NOT NULL DEFAULT 'CITIZEN',
    department_id INT NULL,
    reset_password_token VARCHAR(255) NULL,
    reset_password_expires DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------
-- 2. DEPARTMENTS (grievance categorization)
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
    department_id INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL,
    description VARCHAR(200) NULL,
    icon VARCHAR(50) NULL,
    color_class VARCHAR(30) NULL
);

INSERT IGNORE INTO departments (department_name, description, icon, color_class) VALUES
('Graffiti', 'Vandalism, tags, unwanted artwork', 'Paintbrush', 'color-red'),
('Trash & Litter', 'Overflowing bins, illegal dumping, litter', 'Trash2', 'color-orange'),
('Infrastructure', 'Potholes, broken sidewalks, damaged roads', 'Construction', 'color-yellow'),
('Street Lighting', 'Broken lights, dark areas, safety concerns', 'Lightbulb', 'color-blue'),
('Vegetation', 'Overgrown plants, dead trees, landscaping', 'TreePine', 'color-green'),
('Traffic & Parking', 'Signage, parking violations, traffic flow', 'Car', 'color-purple'),
('Public Safety', 'Suspicious activity, safety hazards', 'Shield', 'color-red'),
('Noise Issues', 'Construction noise, loud neighbors, events', 'Volume2', 'color-indigo'),
('Water & Drainage', 'Leaks, flooding, drainage problems', 'Droplet', 'color-cyan'),
('Other', 'Issues not covered by other categories', 'MoreHorizontal', 'color-gray');

ALTER TABLE users
  ADD CONSTRAINT fk_users_department
  FOREIGN KEY (department_id) REFERENCES departments(department_id);

-- --------------------------------------------
-- 3. LOCATIONS (optional area/city/state/pincode for a complaint)
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS locations (
    location_id INT AUTO_INCREMENT PRIMARY KEY,
    state VARCHAR(100) NULL,
    city VARCHAR(100) NULL,
    area VARCHAR(150) NULL,
    pincode VARCHAR(10) NULL
);

-- --------------------------------------------
-- 4. COMPLAINTS (main grievance table)
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS complaints (
    complaint_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('PENDING','IN_PROGRESS','RESOLVED') DEFAULT 'PENDING',
    user_id INT,
    department_id INT,
    location_id INT,
    attachment_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (department_id) REFERENCES departments(department_id),
    FOREIGN KEY (location_id) REFERENCES locations(location_id)
);

-- --------------------------------------------
-- 5. COMPLAINT_UPDATES (status history / audit trail)
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS complaint_updates (
    update_id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT,
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    updated_by INT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id),
    FOREIGN KEY (updated_by) REFERENCES users(user_id)
);

-- --------------------------------------------
-- 6. First superadmin (bootstrap)
-- --------------------------------------------
-- Registration (POST /api/auth/register) always creates a CITIZEN — it can
-- never self-assign a role. To create your first admin account:
--   1. Register normally through the app.
--   2. Run:  UPDATE users SET role = 'SUPERADMIN' WHERE email = 'you@example.com';
-- From then on, use PUT /api/admin/users/:id/role (superadmin only) to
-- promote further Admins/Superadmins.
