import { body } from 'express-validator';
import { validateRequest } from '../middleware/validationMiddleware.js';

export const jobPostValidator = [
  body('title')
    .notEmpty()
    .withMessage('Job title is required')
    .trim(),
  body('description')
    .notEmpty()
    .withMessage('Job description is required')
    .trim(),
  body('location')
    .notEmpty()
    .withMessage('Job location is required')
    .trim(),
  body('type')
    .isIn(['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'])
    .withMessage('Invalid job type'),
  body('workplace')
    .isIn(['On-site', 'Remote', 'Hybrid'])
    .withMessage('Invalid workplace setting'),
  body('skillsRequired')
    .optional()
    .isArray()
    .withMessage('Skills must be provided as an array'),
  body('requirements')
    .optional()
    .isArray()
    .withMessage('Requirements must be provided as an array'),
  body('salaryRange.min')
    .optional()
    .isNumeric()
    .withMessage('Minimum salary must be a number'),
  body('salaryRange.max')
    .optional()
    .isNumeric()
    .withMessage('Maximum salary must be a number'),
  body('experienceLevel')
    .isIn(['Entry Level', 'Mid Level', 'Senior Level', 'Lead / Executive'])
    .withMessage('Invalid experience level'),
  validateRequest,
];
