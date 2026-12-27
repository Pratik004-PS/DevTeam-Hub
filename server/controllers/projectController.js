const Project = require('../models/Project');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const logActivity = require('../utils/logActivity');

const hasProjectAccess = (project, userId) => {
  if (project.owner.equals(userId)) return true;
  return (project.members || []).some((m) =>
    m._id ? m._id.equals(userId) : m.equals(userId)
  );
};

// GET /api/projects
const getProjects = asyncHandler(async (req, res) => {
  const { status, search } = req.query;

  const query = {
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  };

  if (status && status !== 'All') {
    query.status = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$and = [{ $or: [{ name: regex }, { description: regex }] }];
  }

  const projects = await Project.find(query)
    .populate('owner', 'name email role title')
    .populate('members', 'name email role title')
    .sort({ updatedAt: -1 });

  // Attach task counts per project
  const projectIds = projects.map((p) => p._id);
  const taskStats = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(taskStats.map((s) => [s._id.toString(), s]));
  const enriched = projects.map((p) => {
    const stats = statsMap.get(p._id.toString()) || { totalTasks: 0, completedTasks: 0 };
    return {
      ...p.toObject(),
      totalTasks: stats.totalTasks,
      completedTasks: stats.completedTasks,
    };
  });

  res.json({
    success: true,
    data: enriched,
  });
});

// POST /api/projects
const createProject = asyncHandler(async (req, res) => {
  const { name, description, status, startDate, deadline, members } = req.body;

  if (new Date(deadline) < new Date(startDate)) {
    throw new ApiError(400, 'Deadline must be on or after the start date.');
  }

  const memberSet = new Set([req.user._id.toString(), ...(members || [])]);

  const project = await Project.create({
    name,
    description,
    status: status || 'Active',
    startDate,
    deadline,
    owner: req.user._id,
    members: Array.from(memberSet),
  });

  await logActivity({
    action: 'project.created',
    description: `${req.user.name} created project "${project.name}"`,
    user: req.user._id,
    project: project._id,
  });

  const populated = await Project.findById(project._id)
    .populate('owner', 'name email role title')
    .populate('members', 'name email role title');

  res.status(201).json({
    success: true,
    message: 'Project created successfully.',
    data: { ...populated.toObject(), totalTasks: 0, completedTasks: 0 },
  });
});

// GET /api/projects/:id
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name email role title')
    .populate('members', 'name email role title');

  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }
  if (!hasProjectAccess(project, req.user._id)) {
    throw new ApiError(403, 'You do not have access to this project.');
  }

  const tasks = await Task.find({ project: project._id })
    .populate('assignedTo', 'name email role title')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: { project, tasks },
  });
});

// PUT /api/projects/:id
const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }
  if (!hasProjectAccess(project, req.user._id)) {
    throw new ApiError(403, 'You do not have permission to update this project.');
  }

  const { name, description, status, startDate, deadline, members } = req.body;
  const nextStart = startDate ? new Date(startDate) : project.startDate;
  const nextDeadline = deadline ? new Date(deadline) : project.deadline;

  if (nextDeadline < nextStart) {
    throw new ApiError(400, 'Deadline must be on or after the start date.');
  }

  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  if (status !== undefined) project.status = status;
  if (startDate !== undefined) project.startDate = startDate;
  if (deadline !== undefined) project.deadline = deadline;
  if (Array.isArray(members)) {
    const memberSet = new Set([project.owner.toString(), ...members]);
    project.members = Array.from(memberSet);
  }

  await project.save();

  await logActivity({
    action: 'project.updated',
    description: `${req.user.name} updated project "${project.name}"`,
    user: req.user._id,
    project: project._id,
  });

  const populated = await Project.findById(project._id)
    .populate('owner', 'name email role title')
    .populate('members', 'name email role title');

  res.json({
    success: true,
    message: 'Project updated successfully.',
    data: populated,
  });
});

// DELETE /api/projects/:id
const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }
  if (!project.owner.equals(req.user._id)) {
    throw new ApiError(403, 'Only the project owner can delete this project.');
  }

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();

  await logActivity({
    action: 'project.deleted',
    description: `${req.user.name} deleted project "${project.name}"`,
    user: req.user._id,
    project: null,
  });

  res.json({
    success: true,
    message: 'Project and its tasks deleted successfully.',
  });
});

module.exports = {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  hasProjectAccess,
};
