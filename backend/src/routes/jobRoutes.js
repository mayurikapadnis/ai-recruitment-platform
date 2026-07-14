import express from 'express';
import { 
  createJob, 
  getAllJobs, 
  getJobById, 
  updateJob, 
  deleteJob, 
  getRecruiterJobs, 
  saveJob, 
  unsaveJob, 
  getSavedJobs 
} from '../controllers/jobController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { jobPostValidator } from '../validators/jobValidator.js';

const router = express.Router();

// Public routes
router.get('/', getAllJobs);
router.get('/:id', getJobById);

// Protected candidate routes
router.get('/saved/all', protect, authorizeRoles('Candidate'), getSavedJobs);
router.post('/:id/save', protect, authorizeRoles('Candidate'), saveJob);
router.post('/:id/unsave', protect, authorizeRoles('Candidate'), unsaveJob);

// Protected recruiter routes
router.post('/', protect, authorizeRoles('Recruiter'), jobPostValidator, createJob);
router.get('/recruiter/all', protect, authorizeRoles('Recruiter'), getRecruiterJobs);

// Modifying routes (recruiter/admin)
router.put('/:id', protect, authorizeRoles('Recruiter', 'Admin'), updateJob);
router.delete('/:id', protect, authorizeRoles('Recruiter', 'Admin'), deleteJob);

export default router;
