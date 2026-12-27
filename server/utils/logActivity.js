const Activity = require('../models/Activity');

const logActivity = async ({ action, description, user, project = null }) => {
  try {
    await Activity.create({ action, description, user, project });
  } catch (err) {
    // Non-blocking activity logging
    console.error('Activity log error:', err.message);
  }
};

module.exports = logActivity;
