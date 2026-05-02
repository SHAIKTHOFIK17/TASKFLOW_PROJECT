const taskService = require('../services/taskService');

// ==========================
// GET TASKS BY PROJECT
// ==========================
const getByProject = async (req, res) => {
  try {
    const tasks = await taskService.getTasksByProject(
      req.params.projectId,
      req.user.id
    );
    res.json(tasks);
  } catch (err) {
    res.status(403).json({ error: err.message });
  }
};

// ==========================
// GET SINGLE TASK
// ==========================
const getOne = async (req, res) => {
  try {
    const task = await taskService.getTaskById(
      req.params.id,
      req.user.id
    );
    res.json(task);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

// ==========================
// CREATE TASK
// ==========================
const create = async (req, res) => {
  try {
    const task = await taskService.createTask(
      req.body,
      req.user.id
    );
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ==========================
// UPDATE TASK
// ==========================
const update = async (req, res) => {
  try {
    const task = await taskService.updateTask(
      req.params.id,
      req.body,
      req.user.id
    );
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ==========================
// DELETE TASK
// ==========================
const remove = async (req, res) => {
  try {
    const result = await taskService.deleteTask(
      req.params.id,
      req.user.id
    );
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ==========================
// UPDATE STATUS
// ==========================
const updateStatus = async (req, res) => {
  try {
    const task = await taskService.updateTaskStatus(
      req.params.id,
      req.body.status,
      req.user.id
    );
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ==========================
// ✅ GET TASKS BY USER
// ==========================
const getTasksByUser = async (req, res) => {
  try {
    const tasks = await taskService.getTasksByUser(req.user.id);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ==========================
// ✅ COMMENTS
// ==========================
const getComments = async (req, res) => {
  try {
    const comments = await taskService.getComments(req.params.taskId);
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const addComment = async (req, res) => {
  try {
    const comment = await taskService.addComment(
      req.params.taskId,
      req.user.id,
      req.body.comment
    );
    res.json(comment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    await taskService.deleteComment(req.params.commentId);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ==========================
// EXPORTS
// ==========================
module.exports = {
  getByProject,
  getOne,
  create,
  update,
  remove,
  updateStatus,
  getTasksByUser,
  getComments,
  addComment,
  deleteComment
};