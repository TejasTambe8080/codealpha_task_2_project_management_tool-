const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a project name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['admin', 'member', 'viewer'],
      default: 'member'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  columns: [{
    name: {
      type: String,
      required: true
    },
    order: {
      type: Number,
      default: 0
    },
    color: {
      type: String,
      default: '#6366f1'
    }
  }],
  status: {
    type: String,
    enum: ['active', 'completed', 'archived'],
    default: 'active'
  },
  color: {
    type: String,
    default: '#6366f1'
  },
  dueDate: {
    type: Date
  }
}, {
  timestamps: true
});

// Add owner to members on creation
projectSchema.pre('save', function(next) {
  if (this.isNew) {
    // Add default columns if not provided
    if (!this.columns || this.columns.length === 0) {
      this.columns = [
        { name: 'To Do', order: 0, color: '#6366f1' },
        { name: 'In Progress', order: 1, color: '#f59e0b' },
        { name: 'Review', order: 2, color: '#8b5cf6' },
        { name: 'Done', order: 3, color: '#10b981' }
      ];
    }
    // Add owner as admin member
    const ownerExists = this.members.some(m => m.user.toString() === this.owner.toString());
    if (!ownerExists) {
      this.members.push({ user: this.owner, role: 'admin' });
    }
  }
  next();
});

module.exports = mongoose.model('Project', projectSchema);
