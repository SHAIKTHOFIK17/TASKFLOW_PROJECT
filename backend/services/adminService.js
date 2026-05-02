const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// ── Users ─────────────────────────────────────────────
const getAllUsers = async () => {
  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.role, u.is_active, u.avatar, u.created_at,
     COUNT(DISTINCT pm.project_id) AS project_count,
     COUNT(DISTINCT t.id) AS task_count
     FROM Users u
     LEFT JOIN ProjectMembers pm ON pm.user_id = u.id
     LEFT JOIN Tasks t ON t.assignee_id = u.id
     GROUP BY u.id
     ORDER BY u.role DESC, u.created_at ASC`
  );
  return rows;
};

const getUserById = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.role, u.is_active, u.avatar, u.created_at,
     COUNT(DISTINCT pm.project_id) AS project_count
     FROM Users u
     LEFT JOIN ProjectMembers pm ON pm.user_id = u.id
     WHERE u.id = ?
     GROUP BY u.id`,
    [userId]
  );
  if (rows.length === 0) throw new Error('User not found');
  return rows[0];
};

const createUser = async ({ name, email, password, role }) => {
  const [existing] = await pool.execute('SELECT id FROM Users WHERE email = ?', [email]);
  if (existing.length > 0) throw new Error('Email already in use');
  const hashed = await bcrypt.hash(password, 10);
  const [result] = await pool.execute(
    'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, hashed, role || 'user']
  );
  return getUserById(result.insertId);
};

const updateUser = async (userId, { name, email, role, is_active }) => {
  const fields = [], values = [];
  if (name !== undefined)      { fields.push('name = ?');      values.push(name); }
  if (email !== undefined)     { fields.push('email = ?');     values.push(email); }
  if (role !== undefined)      { fields.push('role = ?');      values.push(role); }
  if (is_active !== undefined) { fields.push('is_active = ?'); values.push(is_active); }
  if (fields.length === 0) throw new Error('Nothing to update');
  values.push(userId);
  await pool.execute(`UPDATE Users SET ${fields.join(', ')} WHERE id = ?`, values);
  return getUserById(userId);
};

const deleteUser = async (userId) => {
  const [check] = await pool.execute('SELECT role FROM Users WHERE id = ?', [userId]);
  if (check.length === 0) throw new Error('User not found');
  if (check[0].role === 'admin') throw new Error('Cannot delete admin users');
  await pool.execute('DELETE FROM Users WHERE id = ?', [userId]);
  return { message: 'User deleted' };
};

const toggleUserStatus = async (userId) => {
  const [check] = await pool.execute('SELECT is_active, role FROM Users WHERE id = ?', [userId]);
  if (check.length === 0) throw new Error('User not found');
  if (check[0].role === 'admin') throw new Error('Cannot deactivate admin users');
  const newStatus = check[0].is_active ? 0 : 1;
  await pool.execute('UPDATE Users SET is_active = ? WHERE id = ?', [newStatus, userId]);
  return getUserById(userId);
};

// ── Projects (admin sees all) ─────────────────────────
const getAllProjectsAdmin = async () => {
  const [rows] = await pool.execute(
    `SELECT p.*, u.name AS owner_name,
     COUNT(DISTINCT pm.user_id) AS member_count,
     COUNT(DISTINCT t.id) AS task_count
     FROM Projects p
     JOIN Users u ON u.id = p.owner_id
     LEFT JOIN ProjectMembers pm ON pm.project_id = p.id
     LEFT JOIN Tasks t ON t.project_id = p.id
     GROUP BY p.id
     ORDER BY p.created_at DESC`
  );
  return rows;
};

const createProjectAdmin = async ({ name, description, color, owner_id }) => {
  // Verify owner exists
  const [user] = await pool.execute('SELECT id FROM Users WHERE id = ?', [owner_id]);
  if (user.length === 0) throw new Error('Owner user not found');

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.execute(
      'INSERT INTO Projects (name, description, color, owner_id) VALUES (?, ?, ?, ?)',
      [name, description || null, color || '#7C3AED', owner_id]
    );
    const projectId = result.insertId;
    await conn.execute(
      'INSERT INTO ProjectMembers (project_id, user_id, role) VALUES (?, ?, ?)',
      [projectId, owner_id, 'owner']
    );
    await conn.commit();
    const [proj] = await conn.execute(
      `SELECT p.*, u.name AS owner_name FROM Projects p JOIN Users u ON u.id = p.owner_id WHERE p.id = ?`,
      [projectId]
    );
    return proj[0];
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

const updateProjectAdmin = async (projectId, { name, description, color, owner_id }) => {
  const fields = [], values = [];
  if (name !== undefined)        { fields.push('name = ?');        values.push(name); }
  if (description !== undefined) { fields.push('description = ?'); values.push(description); }
  if (color !== undefined)       { fields.push('color = ?');       values.push(color); }
  if (owner_id !== undefined)    { fields.push('owner_id = ?');    values.push(owner_id); }
  if (fields.length === 0) throw new Error('Nothing to update');
  values.push(projectId);
  await pool.execute(`UPDATE Projects SET ${fields.join(', ')} WHERE id = ?`, values);
  const [proj] = await pool.execute(
    `SELECT p.*, u.name AS owner_name FROM Projects p JOIN Users u ON u.id = p.owner_id WHERE p.id = ?`,
    [projectId]
  );
  return proj[0];
};

const deleteProjectAdmin = async (projectId) => {
  const [check] = await pool.execute('SELECT id FROM Projects WHERE id = ?', [projectId]);
  if (check.length === 0) throw new Error('Project not found');
  await pool.execute('DELETE FROM Projects WHERE id = ?', [projectId]);
  return { message: 'Project deleted' };
};

// ── Project Assignments ───────────────────────────────
const assignProject = async (projectId, userId, role = 'member') => {
  // Check project exists
  const [proj] = await pool.execute('SELECT id FROM Projects WHERE id = ?', [projectId]);
  if (proj.length === 0) throw new Error('Project not found');
  // Check user exists
  const [user] = await pool.execute('SELECT id FROM Users WHERE id = ?', [userId]);
  if (user.length === 0) throw new Error('User not found');

  await pool.execute(
    `INSERT INTO ProjectMembers (project_id, user_id, role) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE role = VALUES(role)`,
    [projectId, userId, role]
  );
  return getProjectMembers(projectId);
};

const removeUserFromProject = async (projectId, userId) => {
  // Don't remove the owner
  const [proj] = await pool.execute('SELECT owner_id FROM Projects WHERE id = ?', [projectId]);
  if (proj.length === 0) throw new Error('Project not found');
  if (proj[0].owner_id === parseInt(userId)) throw new Error('Cannot remove the project owner');

  await pool.execute(
    'DELETE FROM ProjectMembers WHERE project_id = ? AND user_id = ?',
    [projectId, userId]
  );
  return getProjectMembers(projectId);
};

const getProjectMembers = async (projectId) => {
  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.avatar, u.role AS system_role, pm.role AS project_role, pm.joined_at
     FROM Users u
     JOIN ProjectMembers pm ON pm.user_id = u.id
     WHERE pm.project_id = ?
     ORDER BY pm.role ASC, u.name ASC`,
    [projectId]
  );
  return rows;
};

const bulkAssignProject = async (projectId, userAssignments) => {
  // userAssignments = [{ userId, role }]
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const { userId, role } of userAssignments) {
      await conn.execute(
        `INSERT INTO ProjectMembers (project_id, user_id, role) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE role = VALUES(role)`,
        [projectId, userId, role || 'member']
      );
    }
    await conn.commit();
    return getProjectMembers(projectId);
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

// ── Stats ─────────────────────────────────────────────
const getDashboardStats = async () => {
  const [[userStats]] = await pool.execute(
    `SELECT COUNT(*) AS total, SUM(role='admin') AS admins, SUM(role='user') AS users, SUM(is_active=0) AS inactive FROM Users`
  );
  const [[projectStats]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM Projects`
  );
  const [[taskStats]] = await pool.execute(
    `SELECT COUNT(*) AS total,
     SUM(status='todo') AS todo,
     SUM(status='in_progress') AS in_progress,
     SUM(status='review') AS review,
     SUM(status='done') AS done
     FROM Tasks`
  );
  const [recentUsers] = await pool.execute(
    `SELECT id, name, email, role, created_at FROM Users ORDER BY created_at DESC LIMIT 5`
  );
  const [recentProjects] = await pool.execute(
    `SELECT p.id, p.name, p.color, u.name AS owner_name, p.created_at
     FROM Projects p JOIN Users u ON u.id = p.owner_id
     ORDER BY p.created_at DESC LIMIT 5`
  );
  return { userStats, projectStats, taskStats, recentUsers, recentProjects };
};

module.exports = {
  getAllUsers, getUserById, createUser, updateUser, deleteUser, toggleUserStatus,
  getAllProjectsAdmin, createProjectAdmin, updateProjectAdmin, deleteProjectAdmin,
  assignProject, removeUserFromProject, getProjectMembers, bulkAssignProject,
  getDashboardStats,
};
