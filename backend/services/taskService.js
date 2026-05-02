const pool = require('../config/db');

// ==========================
// GET TASKS BY PROJECT
// ==========================
const getTasksByProject = async (projectId, userId) => {
  const [member] = await pool.execute(
    'SELECT user_id FROM ProjectMembers WHERE project_id = ? AND user_id = ?',
    [projectId, userId]
  );
  if (member.length === 0) throw new Error('Access denied');

  const [rows] = await pool.execute(
    `SELECT t.*, 
     u.name as assignee_name, u.email as assignee_email,
     c.name as creator_name
     FROM Tasks t
     LEFT JOIN Users u ON u.id = t.assignee_id
     LEFT JOIN Users c ON c.id = t.created_by
     WHERE t.project_id = ?
     ORDER BY t.position ASC, t.created_at ASC`,
    [projectId]
  );

  return rows;
};

// ==========================
// GET TASK BY ID
// ==========================
const getTaskById = async (taskId, userId) => {
  const [rows] = await pool.execute(
    `SELECT t.*, 
     u.name as assignee_name,
     c.name as creator_name
     FROM Tasks t
     LEFT JOIN Users u ON u.id = t.assignee_id
     LEFT JOIN Users c ON c.id = t.created_by
     JOIN ProjectMembers pm ON pm.project_id = t.project_id AND pm.user_id = ?
     WHERE t.id = ?`,
    [userId, taskId]
  );

  if (!rows.length) throw new Error('Task not found');
  return rows[0];
};

// ==========================
// CREATE TASK (ADMIN CONTROL)
// ==========================
const createTask = async (data, userId) => {
  const { title, description, status, priority, due_date, project_id, assignee_id } = data;

  const [member] = await pool.execute(
    'SELECT role FROM ProjectMembers WHERE project_id = ? AND user_id = ?',
    [project_id, userId]
  );
  if (!member.length) throw new Error('Access denied');

  const isAdmin = member[0].role === 'admin';

  const finalAssignee = isAdmin ? (assignee_id || null) : null;

  const [pos] = await pool.execute(
    'SELECT MAX(position) as max_pos FROM Tasks WHERE project_id = ? AND status = ?',
    [project_id, status || 'todo']
  );

  const position = (pos[0].max_pos || 0) + 1;

  const [result] = await pool.execute(
    `INSERT INTO Tasks 
    (title, description, status, priority, due_date, project_id, assignee_id, created_by, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      description || null,
      status || 'todo',
      priority || 'medium',
      due_date || null,
      project_id,
      finalAssignee,
      userId,
      position
    ]
  );

  return getTaskById(result.insertId, userId);
};

// ==========================
// UPDATE TASK (ADMIN CONTROL)
// ==========================
const updateTask = async (taskId, updates, userId) => {
  const existing = await getTaskById(taskId, userId);

  const [member] = await pool.execute(
    'SELECT role FROM ProjectMembers WHERE project_id = ? AND user_id = ?',
    [existing.project_id, userId]
  );

  const isAdmin = member[0]?.role === 'admin';

  const allowed = ['title', 'description', 'status', 'priority', 'due_date', 'assignee_id', 'position'];

  const fields = [];
  const values = [];

  for (const key of allowed) {
    if (updates[key] !== undefined) {

      // 🔒 Only admin can change assignee
      if (key === 'assignee_id' && !isAdmin) continue;

      fields.push(`${key} = ?`);
      values.push(updates[key] === '' ? null : updates[key]);
    }
  }

  if (!fields.length) return existing;

  values.push(taskId);

  await pool.execute(
    `UPDATE Tasks SET ${fields.join(', ')} WHERE id = ?`,
    values
  );

  return getTaskById(taskId, userId);
};

// ==========================
const deleteTask = async (taskId, userId) => {
  await getTaskById(taskId, userId);
  await pool.execute('DELETE FROM Tasks WHERE id = ?', [taskId]);
  return { message: 'Task deleted' };
};

const updateTaskStatus = async (taskId, status, userId) => {
  return updateTask(taskId, { status }, userId);
};

// ==========================
module.exports = {
  getTasksByProject,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus
};