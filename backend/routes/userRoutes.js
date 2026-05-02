const router = require('express').Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

router.use(auth);
router.get('/project/:projectId/members', userController.getProjectMembers);
router.get('/search', userController.searchUsers);
router.put('/profile', userController.updateProfile);

module.exports = router;
