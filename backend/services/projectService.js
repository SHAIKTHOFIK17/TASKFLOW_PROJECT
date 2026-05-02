const pool = require('../config/db');

const getAllProjects = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT p.*, u.name as owner_name,
     (SELECT COUNT(*) FROM Tasks t WHERE t.project_id = p.id) as task_count
     FROM Projects p
     JOIN ProjectMembers pm ON pm.project_id = p.id
     JOIN Users u ON u.id = p.owner_id
     WHERE pm.user_id = ?
     ORDER BY p.created_at DESC`,
    [userId]
  );
  return rows;
};

const getProjectById = async (projectId, userId) => {
  const [rows] = await pool.execute(
    `SELECT p.*, u.name as owner_name FROM Projects p
     JOIN ProjectMembers pm ON pm.project_id = p.id
     JOIN Users u ON u.id = p.owner_id
     WHERE p.id = ? AND pm.user_id = ?`,
    [projectId, userId]
  );
  if (rows.length === 0) throw new Error('Project not found or access denied');
  return rows[0];
};

const createProject = async ({ name, description, color }, userId) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.execute(
      'INSERT INTO Projects (name, description, color, owner_id) VALUES (?, ?, ?, ?)',
      [name, description || null, color || '#7C3AED', userId]
    );
    const projectId = result.insertId;
    await conn.execute(
      'INSERT INTO ProjectMembers (project_id, user_id, role) VALUES (?, ?, ?)',
      [projectId, userId, 'owner']
    );
    await conn.commit();
    const [proj] = await conn.execute('SELECT * FROM Projects WHERE id = ?', [projectId]);
    return proj[0];
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

const updateProject = async (projectId, { name, description, color }, userId) => {
  const [check] = await pool.execute(
    'SELECT id FROM Projects WHERE id = ? AND owner_id = ?',
    [projectId, userId]
  );
  if (check.length === 0) throw new Error('Project not found or access denied');
  await pool.execute(
    'UPDATE Projects SET name = ?, description = ?, color = ? WHERE id = ?',
    [name, description || null, color || '#7C3AED', projectId]
  );
  const [updated] = await pool.execute('SELECT * FROM Projects WHERE id = ?', [projectId]);
  return updated[0];
};

const deleteProject = async (projectId, userId) => {
  const [check] = await pool.execute(
    'SELECT id FROM Projects WHERE id = ? AND owner_id = ?',
    [projectId, userId]
  );
  if (check.length === 0) throw new Error('Project not found or access denied');
  await pool.execute('DELETE FROM Projects WHERE id = ?', [projectId]);
  return { message: 'Project deleted' };
};

module.exports = { getAllProjects, getProjectById, createProject, updateProject, deleteProject };
