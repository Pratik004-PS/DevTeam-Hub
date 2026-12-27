const express = require('express');
const { body } = require('express-validator');
const {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getProjects)
  .post(
    [
      body('name').trim().notEmpty().withMessage('Project name is required'),
      body('startDate').isISO8601().withMessage('Valid start date is required'),
      body('deadline').isISO8601().withMessage('Valid deadline is required'),
      body('status')
        .optional()
        .isIn(['Active', 'Completed', 'On Hold'])
        .withMessage('Invalid project status'),
      validate,
    ],
    createProject
  );

router
  .route('/:id')
  .get(getProjectById)
  .put(
    [
      body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty'),
      body('status')
        .optional()
        .isIn(['Active', 'Completed', 'On Hold'])
        .withMessage('Invalid project status'),
      body('startDate').optional().isISO8601().withMessage('Invalid start date'),
      body('deadline').optional().isISO8601().withMessage('Invalid deadline'),
      validate,
    ],
    updateProject
  )
  .delete(deleteProject);

module.exports = router;
