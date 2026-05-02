const adminService = require('../services/adminService');

// ── Dashboard ─────────────────────────────────────────
const getDashboard = async (req, res) => {
  try {
    const stats = await adminService.getDashboardStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ── Users ─────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const users = await adminService.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await adminService.getUserById(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'name, email, password required' });
    const user = await adminService.createUser({ name, email, password, role });
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await adminService.updateUser(req.params.id, req.body);
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const result = await adminService.deleteUser(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await adminService.toggleUserStatus(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ── Projects ──────────────────────────────────────────
const getAllProjects = async (req, res) => {
  try {
    const projects = await adminService.getAllProjectsAdmin();
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createProject = async (req, res) => {
  try {
    const { name, description, color, owner_id } = req.body;
    if (!name || !owner_id) return res.status(400).json({ error: 'name and owner_id required' });
    const project = await adminService.createProjectAdmin({ name, description, color, owner_id });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await adminService.updateProjectAdmin(req.params.id, req.body);
    res.json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const result = await adminService.deleteProjectAdmin(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ── Assignments ───────────────────────────────────────
const getProjectMembers = async (req, res) => {
  try {
    const members = await adminService.getProjectMembers(req.params.projectId);
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const assignProject = async (req, res) => {
  try {
    const { userId, role } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId required' });
    const members = await adminService.assignProject(req.params.projectId, userId, role);
    res.json(members);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const bulkAssignProject = async (req, res) => {
  try {
    const { assignments } = req.body; // [{ userId, role }]
    if (!Array.isArray(assignments) || assignments.length === 0)
      return res.status(400).json({ error: 'assignments array required' });
    const members = await adminService.bulkAssignProject(req.params.projectId, assignments);
    res.json(members);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const removeUserFromProject = async (req, res) => {
  try {
    const members = await adminService.removeUserFromProject(req.params.projectId, req.params.userId);
    res.json(members);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  getDashboard,
  getAllUsers, getUserById, createUser, updateUser, deleteUser, toggleUserStatus,
  getAllProjects, createProject, updateProject, deleteProject,
  getProjectMembers, assignProject, bulkAssignProject, removeUserFromProject,
};
