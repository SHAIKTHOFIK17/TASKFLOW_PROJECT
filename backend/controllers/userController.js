const userService = require('../services/userService');

const getProjectMembers = async (req, res) => {
  try {
    const members = await userService.getProjectMembers(req.params.projectId, req.user.id);
    res.json(members);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const users = await userService.searchUsers(q, req.user.id);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await userService.updateProfile(req.user.id, req.body);
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getProjectMembers, searchUsers, updateProfile };
