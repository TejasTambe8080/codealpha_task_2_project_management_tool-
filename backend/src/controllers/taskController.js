const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

// @desc    Get tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Private (Project members only)
const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { column, assignee, priority } = req.query;

    let query = { project: projectId };

    if (column) query.column = column;
    if (assignee) query.assignees = assignee;
    if (priority) query.priority = priority;

    const tasks = await Task.find(query)
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ order: 1, createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name columns members');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private (Project members only)
const createTask = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      project, 
      column = 'To Do',
      assignees = [],
      priority = 'medium',
      labels = [],
      dueDate,
      startDate,
      estimatedHours,
      checklist = []
    } = req.body;

    // Get max order for the column
    const maxOrderTask = await Task.findOne({ project, column })
      .sort({ order: -1 })
      .select('order');
    
    const order = maxOrderTask ? maxOrderTask.order + 1 : 0;

    const task = await Task.create({
      title,
      description,
      project,
      column,
      order,
      assignees,
      createdBy: req.user._id,
      priority,
      labels,
      dueDate,
      startDate,
      estimatedHours,
      checklist
    });

    await task.populate('assignees', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    // Create notifications for assignees
    if (assignees.length > 0) {
      const projectDoc = await Project.findById(project);
      const notifications = assignees.map(userId => ({
        recipient: userId,
        sender: req.user._id,
        type: 'task_assigned',
        title: 'New Task Assigned',
        message: `You have been assigned to task "${title}" in project "${projectDoc.name}"`,
        project,
        task: task._id,
        link: `/projects/${project}?task=${task._id}`
      }));
      
      await Notification.insertMany(notifications);
    }

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${project}`).emit('task:created', task);
      
      // Notify assignees
      assignees.forEach(userId => {
        io.to(`user:${userId}`).emit('notification:new', {
          type: 'task_assigned',
          task: task._id
        });
      });
    }

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private (Project members only)
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const previousAssignees = task.assignees.map(a => a.toString());
    const previousColumn = task.column;

    // Update fields
    const allowedFields = [
      'title', 'description', 'column', 'order', 'assignees',
      'priority', 'labels', 'dueDate', 'startDate', 'estimatedHours',
      'checklist', 'attachments'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    // Mark as completed if moved to Done
    if (task.column === 'Done' && previousColumn !== 'Done') {
      task.completedAt = new Date();
    } else if (task.column !== 'Done' && previousColumn === 'Done') {
      task.completedAt = null;
    }

    await task.save();
    await task.populate('assignees', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    // Notify new assignees
    const newAssignees = req.body.assignees?.filter(
      a => !previousAssignees.includes(a.toString())
    ) || [];

    if (newAssignees.length > 0) {
      const project = await Project.findById(task.project);
      const notifications = newAssignees.map(userId => ({
        recipient: userId,
        sender: req.user._id,
        type: 'task_assigned',
        title: 'Task Assigned',
        message: `You have been assigned to task "${task.title}" in project "${project.name}"`,
        project: task.project,
        task: task._id,
        link: `/projects/${task.project}?task=${task._id}`
      }));
      
      await Notification.insertMany(notifications);
    }

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${task.project}`).emit('task:updated', task);
      
      newAssignees.forEach(userId => {
        io.to(`user:${userId}`).emit('notification:new', {
          type: 'task_assigned',
          task: task._id
        });
      });
    }

    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Move task to different column
// @route   PUT /api/tasks/:id/move
// @access  Private (Project members only)
const moveTask = async (req, res) => {
  try {
    const { column, order } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const previousColumn = task.column;

    // Update other tasks' orders in the target column
    await Task.updateMany(
      { project: task.project, column, order: { $gte: order } },
      { $inc: { order: 1 } }
    );

    task.column = column;
    task.order = order;

    // Mark as completed if moved to Done
    if (column === 'Done' && previousColumn !== 'Done') {
      task.completedAt = new Date();
    } else if (column !== 'Done' && previousColumn === 'Done') {
      task.completedAt = null;
    }

    await task.save();
    await task.populate('assignees', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${task.project}`).emit('task:moved', {
        task,
        previousColumn,
        newColumn: column
      });
    }

    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (Project members only)
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const projectId = task.project;
    await task.deleteOne();

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${projectId}`).emit('task:deleted', { taskId: req.params.id });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get my tasks across all projects
// @route   GET /api/tasks/my-tasks
// @access  Private
const getMyTasks = async (req, res) => {
  try {
    const { status, priority, dueDate } = req.query;
    
    let query = { assignees: req.user._id };

    if (status === 'completed') {
      query.column = 'Done';
    } else if (status === 'pending') {
      query.column = { $ne: 'Done' };
    }

    if (priority) {
      query.priority = priority;
    }

    if (dueDate === 'overdue') {
      query.dueDate = { $lt: new Date() };
      query.column = { $ne: 'Done' };
    } else if (dueDate === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      query.dueDate = { $gte: today, $lt: tomorrow };
    } else if (dueDate === 'week') {
      const today = new Date();
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      query.dueDate = { $gte: today, $lte: nextWeek };
    }

    const tasks = await Task.find(query)
      .populate('project', 'name color')
      .populate('assignees', 'name email avatar')
      .sort({ dueDate: 1, priority: -1 });

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getTasksByProject,
  getTask,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  getMyTasks
};
