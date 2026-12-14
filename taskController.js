const mongoose = require('mongoose');
const Task = require('../models/Task');
const taskFields = new Set([
  'title',
  'description',
  'completed',
  'priority',
  'dueDate',
  'workspaceId',
  'assignee',
  'collaborators',
]);

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateTaskPayload(payload, { partial = false } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw badRequest('Request body must be a JSON object');
  }

  const keys = Object.keys(payload);
  if (keys.length === 0) {
    throw badRequest('Request body must include at least one task field');
  }

  const unknownFields = keys.filter((key) => !taskFields.has(key));
  if (unknownFields.length > 0) {
    throw badRequest(`Unknown task field: ${unknownFields.join(', ')}`);
  }

  if (!partial && !Object.prototype.hasOwnProperty.call(payload, 'title')) {
    throw badRequest('Title is required');
  }

  if (payload.title !== undefined && typeof payload.title !== 'string') {
    throw badRequest('Title must be a string');
  }
  if (payload.description !== undefined && typeof payload.description !== 'string') {
    throw badRequest('Description must be a string');
  }
  if (payload.completed !== undefined && typeof payload.completed !== 'boolean') {
    throw badRequest('Completed must be a boolean');
  }
  if (payload.priority !== undefined && !['low', 'medium', 'high'].includes(payload.priority)) {
    throw badRequest('Priority must be low, medium, or high');
  }
  if (payload.workspaceId !== undefined && typeof payload.workspaceId !== 'string') {
    throw badRequest('Workspace ID must be a string');
  }
  if (payload.assignee !== undefined && typeof payload.assignee !== 'string') {
    throw badRequest('Assignee must be a string');
  }
  if (
    payload.collaborators !== undefined &&
    (!Array.isArray(payload.collaborators) ||
      payload.collaborators.some((collaborator) => typeof collaborator !== 'string'))
  ) {
    throw badRequest('Collaborators must be an array of strings');
  }
  if (
    payload.dueDate !== undefined &&
    payload.dueDate !== null &&
    (typeof payload.dueDate !== 'string' || Number.isNaN(Date.parse(payload.dueDate)))
  ) {
    throw badRequest('Due date must be a valid date string or null');
  }
}

async function listTasks(req, res) {
  const filter = {};
  if (req.query.workspaceId !== undefined) {
    if (typeof req.query.workspaceId !== 'string' || req.query.workspaceId.trim() === '') {
      throw badRequest('Workspace ID must be a non-empty string');
    }
    filter.workspaceId = req.query.workspaceId.trim();
  }
  if (req.query.completed !== undefined) {
    if (!['true', 'false'].includes(req.query.completed)) {
      throw badRequest('Completed filter must be true or false');
    }
    filter.completed = req.query.completed === 'true';
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json(tasks);
}

async function createTask(req, res) {
  validateTaskPayload(req.body);
  const task = await Task.create(req.body);
  res.status(201).json(task);
}

async function getTask(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    throw badRequest('Invalid task ID');
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
}

async function updateTask(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    throw badRequest('Invalid task ID');
  }

  validateTaskPayload(req.body, { partial: true });
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
    requireFilter: true,
  });
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
}

async function deleteTask(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    throw badRequest('Invalid task ID');
  }

  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.status(204).end();
}

module.exports = {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
};