import express from 'express';
import { 
  updateCandidateProfile, 
  updateRecruiterProfile, 
  uploadResume, 
  uploadAvatarOrLogo, 
  getAllUsers, 
  updateUserStatus, 
  deleteUser, 
  getPlatformAnalytics 
} from '../controllers/userController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Candidate Profiles
router.put('/profile/candidate', protect, authorizeRoles('Candidate'), updateCandidateProfile);
router.post('/upload-resume', protect, authorizeRoles('Candidate'), upload.single('resume'), uploadResume);

// Recruiter Profiles
router.put('/profile/recruiter', protect, authorizeRoles('Recruiter'), updateRecruiterProfile);

// Common uploads (candidate avatar, recruiter logo)
router.post('/upload-image', protect, upload.single('image'), uploadAvatarOrLogo);

// Admin Routes
router.get('/admin/users', protect, authorizeRoles('Admin'), getAllUsers);
router.put('/admin/users/:id/status', protect, authorizeRoles('Admin'), updateUserStatus);
router.delete('/admin/users/:id', protect, authorizeRoles('Admin'), deleteUser);
router.get('/admin/analytics', protect, authorizeRoles('Admin'), getPlatformAnalytics);

export default router;
