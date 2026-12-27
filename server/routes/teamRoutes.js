const express = require('express');
const { getTeamMembers } = require('../controllers/teamController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getTeamMembers);

module.exports = router;
