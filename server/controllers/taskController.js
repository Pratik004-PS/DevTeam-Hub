const Task = require('../models/Task');
const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const logActivity = require('../utils/logActivity');
const { hasProjectAccess } = require('./projectController');

// GET /api/tasks
const getTasks = asyncHandler(async (req, res) => {
  const { project, status, priority, search, assignedTo } = req.query;

  // Find projects user can access
  const accessibleProjects = await Project.find({
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  }).select('_id');
  const accessibleIds = accessibleProjects.map((p) => p._id);

  const query = {
    $or: [
      { project: { $in: accessibleIds } },
      { assignedTo: req.user._id },
      { createdBy: req.user._id },
    ],
  };

  if (project && project !== 'All') {
    query.project = project;
  }
  if (status && status !== 'All') {
    query.status = status;
  }
  if (priority && priority !== 'All') {
    query.priority = priority;
  }
  if (assignedTo === 'me') {
    query.assignedTo = req.user._id;
  } else if (assignedTo && assignedTo !== 'All') {
    query.assignedTo = assignedTo;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$and = [{ $or: [{ title: regex }, { description: regex }] }];
  }

  const tasks = await Task.find(query)
    .populate('project', 'name status')
    .populate('assignedTo', 'name email role title')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: tasks,
  });
});

// POST /api/tasks
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, project: projectId, assignedTo } = req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Selected project not found.');
  }
  if (!hasProjectAccess(project, req.user._id)) {
    throw new ApiError(403, 'You do not have access to add tasks to this project.');
  }

  // Ensure assignee is also added to project members so they can access it
  if (assignedTo && !project.members.some((m) => m.equals(assignedTo))) {
    project.members.push(assignedTo);
    await project.save();
  }

  const task = await Task.create({
    title,
    description,
    status: status || 'To Do',
    priority: priority || 'Medium',
    dueDate,
    project: project._id,
    assignedTo: assignedTo || null,
    createdBy: req.user._id,
  });

  await logActivity({
    action: 'task.created',
    description: `${req.user.name} created task "${task.title}" in ${project.name}`,
    user: req.user._id,
    project: project._id,
  });

  const populated = await Task.findById(task._id)
    .populate('project', 'name status')
    .populate('assignedTo', 'name email role title')
    .populate('createdBy', 'name email');

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    data: populated,
  });
});

// PUT /api/tasks/:id
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate('project');
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  const canAccess =
    hasProjectAccess(task.project, req.user._id) ||
    (task.assignedTo && task.assignedTo.equals(req.user._id)) ||
    task.createdBy.equals(req.user._id);

  if (!canAccess) {
    throw new ApiError(403, 'You do not have permission to update this task.');
  }

  const prevStatus = task.status;
  const { title, description, status, priority, dueDate, project: projectId, assignedTo } = req.body;

  if (projectId && projectId.toString() !== task.project._id.toString()) {
    const newProject = await Project.findById(projectId);
    if (!newProject || !hasProjectAccess(newProject, req.user._id)) {
      throw new ApiError(403, 'You do not have access to the target project.');
    }
    task.project = newProject._id;
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;
  if (assignedTo !== undefined) {
    task.assignedTo = assignedTo || null;
    if (assignedTo) {
      const proj = await Project.findById(task.project._id || task.project);
      if (proj && !proj.members.some((m) => m.equals(assignedTo))) {
        proj.members.push(assignedTo);
        await proj.save();
      }
    }
  }

  await task.save();

  const activityDesc =
    status && status !== prevStatus
      ? `${req.user.name} moved "${task.title}" from ${prevStatus} to ${status}`
      : `${req.user.name} updated task "${task.title}"`;

  await logActivity({
    action: status && status !== prevStatus ? 'task.status_changed' : 'task.updated',
    description: activityDesc,
    user: req.user._id,
    project: task.project._id || task.project,
  });

  const populated = await Task.findById(task._id)
    .populate('project', 'name status')
    .populate('assignedTo', 'name email role title')
    .populate('createdBy', 'name email');

  res.json({
    success: true,
    message: 'Task updated successfully.',
    data: populated,
  });
});

// DELETE /api/tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate('project');
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  const canDelete =
    hasProjectAccess(task.project, req.user._id) || task.createdBy.equals(req.user._id);

  if (!canDelete) {
    throw new ApiError(403, 'You do not have permission to delete this task.');
  }

  await task.deleteOne();

  await logActivity({
    action: 'task.deleted',
    description: `${req.user.name} deleted task "${task.title}"`,
    user: req.user._id,
    project: task.project._id,
  });

  res.json({
    success: true,
    message: 'Task deleted successfully.',
  });
});

module.exports = { getTasks, createTask, updateTask, deleteTask };
