const User = require('../models/User');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/team
const getTeamMembers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });

  const taskCounts = await Task.aggregate([
    { $match: { assignedTo: { $ne: null } } },
    {
      $group: {
        _id: '$assignedTo',
        assignedTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
      },
    },
  ]);

  const countMap = new Map(taskCounts.map((c) => [c._id.toString(), c]));
  const members = users.map((u) => {
    const stats = countMap.get(u._id.toString()) || {
      assignedTasks: 0,
      completedTasks: 0,
    };
    return {
      ...u.toObject(),
      assignedTasks: stats.assignedTasks,
      completedTasks: stats.completedTasks,
    };
  });

  res.json({
    success: true,
    data: members,
  });
});

module.exports = { getTeamMembers };
