const express = require('express');
const router = express.Router();
const {
  getCommentsByTask,
  createComment,
  updateComment,
  deleteComment
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { commentValidation, validate } = require('../middleware/validation');

router.get('/task/:taskId', protect, getCommentsByTask);

router.route('/')
  .post(protect, commentValidation, validate, createComment);

router.route('/:id')
  .put(protect, updateComment)
  .delete(protect, deleteComment);

module.exports = router;
