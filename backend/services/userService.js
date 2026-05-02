const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const getProjectMembers = async (projectId, userId) => {
  const [member] = await pool.execute(
    'SELECT user_id FROM ProjectMembers WHERE project_id = ? AND user_id = ?',
    [projectId, userId]
  );
  if (member.length === 0) throw new Error('Access denied');

  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.avatar, pm.role
     FROM Users u
     JOIN ProjectMembers pm ON pm.user_id = u.id
     WHERE pm.project_id = ?`,
    [projectId]
  );
  return rows;
};

const searchUsers = async (query, userId) => {
  const [rows] = await pool.execute(
    `SELECT id, name, email, avatar FROM Users
     WHERE (name LIKE ? OR email LIKE ?) AND id != ?
     LIMIT 10`,
    [`%${query}%`, `%${query}%`, userId]
  );
  return rows;
};

const updateProfile = async (userId, { name, avatar }) => {
  await pool.execute(
    'UPDATE Users SET name = ?, avatar = ? WHERE id = ?',
    [name, avatar || null, userId]
  );
  const [rows] = await pool.execute('SELECT id, name, email, avatar FROM Users WHERE id = ?', [userId]);
  return rows[0];
};

module.exports = { getProjectMembers, searchUsers, updateProfile };
