import express from 'express';
import { 
  applyJob, 
  getCandidateApplications, 
  getJobApplicants, 
  updateApplicationStatus, 
  getApplicationDetails 
} from '../controllers/applicationController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Candidate Routes
router.post('/apply/:jobId', protect, authorizeRoles('Candidate'), upload.single('resume'), applyJob);
router.get('/candidate/all', protect, authorizeRoles('Candidate'), getCandidateApplications);

// Recruiter Routes
router.get('/job/:jobId', protect, authorizeRoles('Recruiter'), getJobApplicants);
router.put('/:id/status', protect, authorizeRoles('Recruiter'), updateApplicationStatus);

// Common detailed route
router.get('/:id', protect, getApplicationDetails);

export default router;
