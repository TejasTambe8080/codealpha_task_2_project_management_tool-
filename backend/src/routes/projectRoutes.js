const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  updateMemberRole
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const { projectValidation, validate } = require('../middleware/validation');

router.route('/')
  .get(protect, getProjects)
  .post(protect, projectValidation, validate, createProject);

router.route('/:id')
  .get(protect, getProject)
  .put(protect, updateProject)
  .delete(protect, deleteProject);

router.route('/:id/members')
  .post(protect, addMember);

router.route('/:id/members/:userId')
  .put(protect, updateMemberRole)
  .delete(protect, removeMember);

module.exports = router;
