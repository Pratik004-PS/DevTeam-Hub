const Project = require('../models/Project');
const Task = require('../models/Task');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/dashboard
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  }).sort({ updatedAt: -1 });

  const projectIds = projects.map((p) => p._id);

  const tasks = await Task.find({
    $or: [
      { project: { $in: projectIds } },
      { assignedTo: userId },
      { createdBy: userId },
    ],
  })
    .populate('project', 'name status')
    .populate('assignedTo', 'name email role')
    .sort({ updatedAt: -1 });

  const now = new Date();
  const totalProjects = projects.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const pendingTasks = tasks.filter((t) => t.status !== 'Completed').length;
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < now
  ).length;

  // Task status distribution for chart
  const statusOrder = ['To Do', 'In Progress', 'In Review', 'Completed'];
  const statusChart = statusOrder.map((status) => ({
    name: status,
    count: tasks.filter((t) => t.status === status).length,
  }));

  // Project progress chart
  const projectProgressChart = projects.slice(0, 6).map((proj) => {
    const projTasks = tasks.filter(
      (t) => t.project && t.project._id.toString() === proj._id.toString()
    );
    const done = projTasks.filter((t) => t.status === 'Completed').length;
    const total = projTasks.length;
    return {
      name: proj.name.length > 16 ? proj.name.slice(0, 15) + '…' : proj.name,
      completed: done,
      remaining: total - done,
      progress: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  });

  const recentActivities = await Activity.find({
    $or: [{ project: { $in: projectIds } }, { user: userId }],
  })
    .populate('user', 'name email role')
    .populate('project', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: {
      kpis: {
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        overdueTasks,
      },
      statusChart,
      projectProgressChart,
      recentTasks: tasks.slice(0, 6),
      recentActivities,
    },
  });
});

module.exports = { getDashboardStats };
