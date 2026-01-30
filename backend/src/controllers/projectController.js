const Project = require('../models/Project');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const { generateColor } = require('../utils/helpers');

// @desc    Get all projects for user
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    };

    if (status) {
      query.status = status;
    }

    const projects = await Project.find(query)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort({ updatedAt: -1 });

    // Get task counts for each project
    const projectsWithCounts = await Promise.all(
      projects.map(async (project) => {
        const taskCounts = await Task.aggregate([
          { $match: { project: project._id } },
          { $group: { _id: '$column', count: { $sum: 1 } } }
        ]);
        
        const totalTasks = taskCounts.reduce((sum, c) => sum + c.count, 0);
        const completedTasks = taskCounts.find(c => c._id === 'Done')?.count || 0;

        return {
          ...project.toObject(),
          taskCounts: {
            total: totalTasks,
            completed: completedTasks
          }
        };
      })
    );

    res.json(projectsWithCounts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is member
    const isMember = project.members.some(
      m => m.user._id.toString() === req.user._id.toString()
    );
    const isOwner = project.owner._id.toString() === req.user._id.toString();

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to view this project' });
    }

    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
  try {
    const { name, description, dueDate, color, members } = req.body;

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      dueDate,
      color: color || generateColor(),
      members: members || []
    });

    await project.populate('owner', 'name email avatar');
    await project.populate('members.user', 'name email avatar');

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    if (io) {
      io.emit('project:created', project);
    }

    res.status(201).json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Owner/Admin only)
const updateProject = async (req, res) => {
  try {
    const { name, description, status, dueDate, color, columns } = req.body;
    
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or admin
    const isOwner = project.owner.toString() === req.user._id.toString();
    const memberRole = project.members.find(
      m => m.user.toString() === req.user._id.toString()
    )?.role;

    if (!isOwner && memberRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    project.name = name || project.name;
    project.description = description !== undefined ? description : project.description;
    project.status = status || project.status;
    project.dueDate = dueDate !== undefined ? dueDate : project.dueDate;
    project.color = color || project.color;
    if (columns) project.columns = columns;

    await project.save();
    await project.populate('owner', 'name email avatar');
    await project.populate('members.user', 'name email avatar');

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${project._id}`).emit('project:updated', project);
    }

    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Owner only)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the owner can delete this project' });
    }

    // Delete all tasks in the project
    await Task.deleteMany({ project: project._id });

    await project.deleteOne();

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('project:deleted', { projectId: project._id });
    }

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private (Owner/Admin only)
const addMember = async (req, res) => {
  try {
    const { userId, role = 'member' } = req.body;
    
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check authorization
    const isOwner = project.owner.toString() === req.user._id.toString();
    const memberRole = project.members.find(
      m => m.user.toString() === req.user._id.toString()
    )?.role;

    if (!isOwner && memberRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to add members' });
    }

    // Check if already a member
    const existingMember = project.members.find(
      m => m.user.toString() === userId
    );

    if (existingMember) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    project.members.push({ user: userId, role });
    await project.save();
    await project.populate('members.user', 'name email avatar');

    // Create notification for new member
    await Notification.create({
      recipient: userId,
      sender: req.user._id,
      type: 'project_invite',
      title: 'Project Invitation',
      message: `You have been added to project "${project.name}"`,
      project: project._id,
      link: `/projects/${project._id}`
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${userId}`).emit('notification:new', {
        type: 'project_invite',
        project: project._id
      });
      io.to(`project:${project._id}`).emit('project:memberAdded', project);
    }

    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private (Owner/Admin only)
const removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check authorization
    const isOwner = project.owner.toString() === req.user._id.toString();
    const memberRole = project.members.find(
      m => m.user.toString() === req.user._id.toString()
    )?.role;

    if (!isOwner && memberRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to remove members' });
    }

    // Can't remove owner
    if (req.params.userId === project.owner.toString()) {
      return res.status(400).json({ message: 'Cannot remove the project owner' });
    }

    project.members = project.members.filter(
      m => m.user.toString() !== req.params.userId
    );

    await project.save();
    await project.populate('members.user', 'name email avatar');

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${project._id}`).emit('project:memberRemoved', {
        projectId: project._id,
        userId: req.params.userId
      });
    }

    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update member role
// @route   PUT /api/projects/:id/members/:userId
// @access  Private (Owner only)
const updateMemberRole = async (req, res) => {
  try {
    const { role } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the owner can change roles' });
    }

    const member = project.members.find(
      m => m.user.toString() === req.params.userId
    );

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    member.role = role;
    await project.save();
    await project.populate('members.user', 'name email avatar');

    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  updateMemberRole
};
