const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// All admin routes require auth + admin role
router.use(auth, admin);

// Dashboard
router.get('/dashboard', ctrl.getDashboard);

// Users
router.get('/users', ctrl.getAllUsers);
router.get('/users/:id', ctrl.getUserById);
router.post('/users', ctrl.createUser);
router.put('/users/:id', ctrl.updateUser);
router.delete('/users/:id', ctrl.deleteUser);
router.patch('/users/:id/toggle-status', ctrl.toggleUserStatus);

// Projects (admin view — all projects)
router.get('/projects', ctrl.getAllProjects);
router.post('/projects', ctrl.createProject);
router.put('/projects/:id', ctrl.updateProject);
router.delete('/projects/:id', ctrl.deleteProject);

// Project member assignments
router.get('/projects/:projectId/members', ctrl.getProjectMembers);
router.post('/projects/:projectId/assign', ctrl.assignProject);
router.post('/projects/:projectId/bulk-assign', ctrl.bulkAssignProject);
router.delete('/projects/:projectId/members/:userId', ctrl.removeUserFromProject);

module.exports = router;
