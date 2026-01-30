const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

// @desc    Get comments for a task
// @route   GET /api/comments/task/:taskId
// @access  Private
const getCommentsByTask = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('author', 'name email avatar')
      .populate('mentions', 'name email avatar')
      .sort({ createdAt: 1 });

    res.json(comments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create comment
// @route   POST /api/comments
// @access  Private
const createComment = async (req, res) => {
  try {
    const { content, task, mentions = [], attachments = [] } = req.body;

    // Verify task exists
    const taskDoc = await Task.findById(task).populate('project', 'name');
    if (!taskDoc) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const comment = await Comment.create({
      content,
      task,
      author: req.user._id,
      mentions,
      attachments
    });

    await comment.populate('author', 'name email avatar');
    await comment.populate('mentions', 'name email avatar');

    // Create notifications for mentions
    if (mentions.length > 0) {
      const notifications = mentions.map(userId => ({
        recipient: userId,
        sender: req.user._id,
        type: 'comment_mention',
        title: 'You were mentioned',
        message: `${req.user.name} mentioned you in a comment on "${taskDoc.title}"`,
        project: taskDoc.project._id,
        task: taskDoc._id,
        link: `/projects/${taskDoc.project._id}?task=${taskDoc._id}`
      }));
      
      await Notification.insertMany(notifications);
    }

    // Notify task assignees (except the author and those already mentioned)
    const assigneesToNotify = taskDoc.assignees.filter(
      a => a.toString() !== req.user._id.toString() && !mentions.includes(a.toString())
    );

    if (assigneesToNotify.length > 0) {
      const notifications = assigneesToNotify.map(userId => ({
        recipient: userId,
        sender: req.user._id,
        type: 'comment_added',
        title: 'New Comment',
        message: `${req.user.name} commented on "${taskDoc.title}"`,
        project: taskDoc.project._id,
        task: taskDoc._id,
        link: `/projects/${taskDoc.project._id}?task=${taskDoc._id}`
      }));
      
      await Notification.insertMany(notifications);
    }

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`task:${task}`).emit('comment:created', comment);
      io.to(`project:${taskDoc.project._id}`).emit('task:commentAdded', {
        taskId: task,
        comment
      });

      // Notify mentioned users
      mentions.forEach(userId => {
        io.to(`user:${userId}`).emit('notification:new', {
          type: 'comment_mention',
          task: taskDoc._id
        });
      });
    }

    res.status(201).json(comment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private (Author only)
const updateComment = async (req, res) => {
  try {
    const { content, mentions } = req.body;
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this comment' });
    }

    comment.content = content;
    if (mentions) comment.mentions = mentions;
    comment.isEdited = true;
    comment.editedAt = new Date();

    await comment.save();
    await comment.populate('author', 'name email avatar');
    await comment.populate('mentions', 'name email avatar');

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`task:${comment.task}`).emit('comment:updated', comment);
    }

    res.json(comment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private (Author only)
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    const taskId = comment.task;
    await comment.deleteOne();

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`task:${taskId}`).emit('comment:deleted', { commentId: req.params.id });
    }

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getCommentsByTask,
  createComment,
  updateComment,
  deleteComment
};
