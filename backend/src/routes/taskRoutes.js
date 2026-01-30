const express = require('express');
const router = express.Router();
const {
  getTasksByProject,
  getTask,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  getMyTasks
} = require('../controllers/taskController');
const { protect, projectMember } = require('../middleware/auth');
const { taskValidation, validate } = require('../middleware/validation');

router.get('/my-tasks', protect, getMyTasks);
router.get('/project/:projectId', protect, getTasksByProject);

router.route('/')
  .post(protect, taskValidation, validate, createTask);

router.route('/:id')
  .get(protect, getTask)
  .put(protect, updateTask)
  .delete(protect, deleteTask);

router.put('/:id/move', protect, moveTask);

module.exports = router;
