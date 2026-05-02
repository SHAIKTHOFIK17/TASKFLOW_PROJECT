/**
 * Run this script ONCE after setting up the database to seed admin + demo users
 * with correctly hashed passwords.
 *
 * Usage: node seed.js
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./config/db');

async function seed() {
  console.log('🌱 Seeding database...');

  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash = await bcrypt.hash('password123', 10);

  // Upsert admin
  await pool.execute(
    `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE password = VALUES(password), role = VALUES(role)`,
    ['Super Admin', 'admin@taskflow.com', adminHash, 'admin']
  );

  // Upsert demo users
  const demoUsers = [
    ['Alex Johnson', 'alex@demo.com'],
    ['Sarah Chen', 'sarah@demo.com'],
    ['Marcus Williams', 'marcus@demo.com'],
    ['Priya Patel', 'priya@demo.com'],
  ];
  for (const [name, email] of demoUsers) {
    await pool.execute(
      `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [name, email, userHash, 'user']
    );
  }

  console.log('✅ Admin:  admin@taskflow.com / admin123');
  console.log('✅ Users:  alex@demo.com, sarah@demo.com, marcus@demo.com, priya@demo.com / password123');

  // Get user IDs
  const [users] = await pool.execute(
    "SELECT id, email FROM Users WHERE email IN ('alex@demo.com','sarah@demo.com','marcus@demo.com','priya@demo.com')"
  );
  const byEmail = Object.fromEntries(users.map(u => [u.email, u.id]));
  const alexId = byEmail['alex@demo.com'];
  const sarahId = byEmail['sarah@demo.com'];
  const marcusId = byEmail['marcus@demo.com'];
  const priyaId = byEmail['priya@demo.com'];

  // Create sample projects
  const projects = [
    ['Website Redesign', 'Redesign the company website with modern UI/UX', '#7C3AED', alexId],
    ['Mobile App v2', 'Second version of the mobile application', '#0891B2', alexId],
    ['Marketing Campaign', 'Q1 2025 marketing campaign planning', '#059669', sarahId],
  ];

  const projectIds = [];
  for (const [name, description, color, ownerId] of projects) {
    const [r] = await pool.execute(
      'INSERT IGNORE INTO Projects (name, description, color, owner_id) VALUES (?,?,?,?)',
      [name, description, color, ownerId]
    );
    if (r.insertId) projectIds.push({ id: r.insertId, ownerId });
  }

  // Add members and tasks
  for (const { id, ownerId } of projectIds) {
    await pool.execute(
      'INSERT IGNORE INTO ProjectMembers (project_id, user_id, role) VALUES (?,?,?)',
      [id, ownerId, 'owner']
    );
    const others = [sarahId, marcusId, priyaId].filter(uid => uid !== ownerId);
    for (const uid of others.slice(0, 2)) {
      await pool.execute(
        'INSERT IGNORE INTO ProjectMembers (project_id, user_id, role) VALUES (?,?,?)',
        [id, uid, 'member']
      );
    }
  }

  if (projectIds.length > 0) {
    const pid = projectIds[0].id;
    const taskData = [
      ['Design new homepage layout', 'todo', 'high', sarahId, 1],
      ['Set up CI/CD pipeline', 'todo', 'medium', marcusId, 2],
      ['Implement user authentication', 'in_progress', 'high', alexId, 1],
      ['API integration testing', 'in_progress', 'medium', sarahId, 2],
      ['Code review - Navigation', 'review', 'low', marcusId, 1],
      ['Launch beta version', 'done', 'urgent', alexId, 1],
    ];
    for (const [title, status, priority, assigneeId, pos] of taskData) {
      await pool.execute(
        'INSERT IGNORE INTO Tasks (title, status, priority, project_id, assignee_id, created_by, position) VALUES (?,?,?,?,?,?,?)',
        [title, status, priority, pid, assigneeId, alexId, pos]
      );
    }
  }

  console.log('✅ Sample projects and tasks created');
  process.exit(0);
}

seed().catch(err => { console.error('Seed failed:', err.message); process.exit(1); });
