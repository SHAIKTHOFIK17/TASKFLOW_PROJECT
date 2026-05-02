-- Create database
CREATE DATABASE IF NOT EXISTS asana_clone;
USE asana_clone;

-- Users table
CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(500) DEFAULT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Projects table
CREATE TABLE IF NOT EXISTS Projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  color VARCHAR(7) DEFAULT '#7C3AED',
  owner_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- Project Members (many-to-many)
CREATE TABLE IF NOT EXISTS ProjectMembers (
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  role ENUM('owner', 'member', 'viewer') DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id, user_id),
  FOREIGN KEY (project_id) REFERENCES Projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- Tasks table
CREATE TABLE IF NOT EXISTS Tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  status ENUM('todo', 'in_progress', 'review', 'done') DEFAULT 'todo',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  due_date DATE DEFAULT NULL,
  project_id INT NOT NULL,
  assignee_id INT DEFAULT NULL,
  created_by INT NOT NULL,
  position INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES Projects(id) ON DELETE CASCADE,
  FOREIGN KEY (assignee_id) REFERENCES Users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES Users(id) ON DELETE CASCADE
);

-- Seed admin user (password: admin123)
INSERT IGNORE INTO Users (name, email, password, role) VALUES
('Super Admin', 'admin@taskflow.com', '$2a$10$rJ2SkjlGtVMbxbgTgVtlCuPfLFVjrQPOgzXHhFsX3w1vQ5LmX3d5m', 'admin');

-- Seed demo users (password: password123)
INSERT IGNORE INTO Users (name, email, password, role) VALUES
('Alex Johnson', 'alex@demo.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user'),
('Sarah Chen', 'sarah@demo.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user'),
('Marcus Williams', 'marcus@demo.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user'),
('Priya Patel', 'priya@demo.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user');

-- Seed projects (owned by Alex, id=2)
INSERT IGNORE INTO Projects (name, description, color, owner_id) VALUES
('Website Redesign', 'Redesign the company website with modern UI/UX', '#7C3AED', 2),
('Mobile App v2', 'Second version of the mobile application', '#0891B2', 2),
('Marketing Campaign', 'Q1 2025 marketing campaign planning', '#059669', 2);

-- Add members to projects
INSERT IGNORE INTO ProjectMembers (project_id, user_id, role) VALUES
(1, 2, 'owner'), (1, 3, 'member'), (1, 4, 'member'),
(2, 2, 'owner'), (2, 3, 'member'),
(3, 2, 'owner'), (3, 5, 'member');

-- Seed tasks
INSERT IGNORE INTO Tasks (title, description, status, priority, project_id, assignee_id, created_by, position) VALUES
('Design new homepage layout', 'Create wireframes and mockups for the new homepage', 'todo', 'high', 1, 3, 2, 1),
('Set up CI/CD pipeline', 'Configure automated deployment with GitHub Actions', 'todo', 'medium', 1, 4, 2, 2),
('Implement user authentication', 'JWT-based auth with refresh tokens', 'in_progress', 'high', 1, 2, 2, 1),
('API integration testing', 'Write and run integration tests for all API endpoints', 'in_progress', 'medium', 1, 3, 2, 2),
('Code review - Navigation component', 'Review PR #42 for the navigation refactor', 'review', 'low', 1, 4, 2, 1),
('Launch beta version', 'Deploy beta to staging and notify testers', 'done', 'urgent', 1, 2, 2, 1),
('Fix login bug on iOS', 'Users cannot login on iOS 16 devices', 'todo', 'urgent', 2, 2, 2, 1),
('Design onboarding flow', 'Create 5-screen onboarding experience', 'in_progress', 'high', 2, 3, 2, 1),
('Write blog post', 'Announce the new campaign launch', 'todo', 'medium', 3, 5, 2, 1);
