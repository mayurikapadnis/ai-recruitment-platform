import { body } from 'express-validator';
import { validateRequest } from '../middleware/validationMiddleware.js';

export const interviewScheduleValidator = [
  body('applicationId')
    .notEmpty()
    .withMessage('Application ID is required')
    .isMongoId()
    .withMessage('Invalid Application ID format'),
  body('title')
    .notEmpty()
    .withMessage('Interview title is required')
    .trim(),
  body('date')
    .notEmpty()
    .withMessage('Interview date and time are required')
    .isISO8601()
    .withMessage('Invalid date format (must be ISO8601)'),
  body('duration')
    .optional()
    .isInt({ min: 10, max: 180 })
    .withMessage('Duration must be between 10 and 180 minutes'),
  body('type')
    .isIn(['Virtual', 'In-Person', 'Phone'])
    .withMessage('Invalid interview type'),
  body('meetingLink')
    .optional()
    .isURL()
    .withMessage('Invalid meeting URL format'),
  validateRequest,
];
