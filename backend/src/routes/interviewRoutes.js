import express from 'express';
import { 
  scheduleInterview, 
  getCandidateInterviews, 
  getRecruiterInterviews, 
  updateInterview, 
  cancelInterview, 
  submitFeedback 
} from '../controllers/interviewController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { interviewScheduleValidator } from '../validators/interviewValidator.js';

const router = express.Router();

// Candidate Routes
router.get('/candidate/all', protect, authorizeRoles('Candidate'), getCandidateInterviews);

// Recruiter Routes
router.post('/', protect, authorizeRoles('Recruiter'), interviewScheduleValidator, scheduleInterview);
router.get('/recruiter/all', protect, authorizeRoles('Recruiter'), getRecruiterInterviews);
router.put('/:id', protect, authorizeRoles('Recruiter'), updateInterview);
router.put('/:id/cancel', protect, authorizeRoles('Recruiter'), cancelInterview);
router.put('/:id/feedback', protect, authorizeRoles('Recruiter'), submitFeedback);

export default router;
