-- Initialize database schema for Leave Management System
CREATE DATABASE IF NOT EXISTS leave_ms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE leave_ms;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('EMPLOYEE','ADMIN') NOT NULL DEFAULT 'EMPLOYEE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Leaves table
CREATE TABLE IF NOT EXISTS leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('CASUAL','SICK','EARNED','UNPAID') NOT NULL DEFAULT 'CASUAL',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  manager_comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_leaves_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Optional: simple view for quick auditing
CREATE OR REPLACE VIEW v_leave_summary AS
  SELECT l.id, u.name AS employee, l.type, l.start_date, l.end_date, l.status, l.created_at
  FROM leaves l JOIN users u ON u.id = l.user_id;

-- NOTE: Admin user is created by the Node app on first boot if missing.
