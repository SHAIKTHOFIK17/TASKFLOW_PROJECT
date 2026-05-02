const router = require('express').Router();
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');
const ctrl = require('../controllers/taskController');

router.use(auth);
router.get('/project/:projectId', taskController.getByProject);
router.get('/:id', taskController.getOne);
router.post('/', taskController.create);
router.put('/:id', taskController.update);
router.patch('/:id/status', taskController.updateStatus);
router.delete('/:id', taskController.remove);
router.get('/user/:userId', ctrl.getTasksByUser);

// ✅ Comments
router.get('/:taskId/comments', ctrl.getComments);
router.post('/:taskId/comments', ctrl.addComment);
router.delete('/:taskId/comments/:commentId', ctrl.deleteComment);

module.exports = router;
