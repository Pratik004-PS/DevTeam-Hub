const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(
    [
      body('title').trim().notEmpty().withMessage('Task title is required'),
      body('project').isMongoId().withMessage('Valid project ID is required'),
      body('dueDate').isISO8601().withMessage('Valid due date is required'),
      body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
      body('status')
        .optional()
        .isIn(['To Do', 'In Progress', 'In Review', 'Completed'])
        .withMessage('Invalid status'),
      validate,
    ],
    createTask
  );

router
  .route('/:id')
  .put(
    [
      body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty'),
      body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
      body('status')
        .optional()
        .isIn(['To Do', 'In Progress', 'In Review', 'Completed'])
        .withMessage('Invalid status'),
      body('dueDate').optional().isISO8601().withMessage('Invalid due date'),
      validate,
    ],
    updateTask
  )
  .delete(deleteTask);

module.exports = router;
