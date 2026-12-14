const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [200, 'Title must be 200 characters or fewer'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [2000, 'Description must be 2000 characters or fewer'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    workspaceId: {
      type: String,
      trim: true,
      minlength: [1, 'Workspace ID cannot be empty'],
      maxlength: [100, 'Workspace ID must be 100 characters or fewer'],
      default: 'default',
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: [100, 'Assignee must be 100 characters or fewer'],
      default: '',
    },
    collaborators: {
      type: [{
        type: String,
        trim: true,
        maxlength: [100, 'Collaborator IDs must be 100 characters or fewer'],
      }],
      default: [],
      validate: {
        validator: (collaborators) => collaborators.length <= 50,
        message: 'A task can have at most 50 collaborators',
      },
    },
  },
  { timestamps: true }
);

taskSchema.index({ workspaceId: 1, createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);