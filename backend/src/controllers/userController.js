import User from '../models/User.js';
import CandidateProfile from '../models/CandidateProfile.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { uploadToCloudinary } from '../services/cloudinaryService.js';

// Update Candidate Profile
export const updateCandidateProfile = async (req, res, next) => {
  try {
    const { title, bio, skills, experience, education, portfolioUrl, githubUrl, linkedinUrl } = req.body;

    let profile = await CandidateProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new CandidateProfile({ user: req.user.id });
    }

    if (title !== undefined) profile.title = title;
    if (bio !== undefined) profile.bio = bio;
    if (skills !== undefined) profile.skills = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
    if (experience !== undefined) profile.experience = experience;
    if (education !== undefined) profile.education = education;
    if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl;
    if (githubUrl !== undefined) profile.githubUrl = githubUrl;
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Candidate profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// Update Recruiter Profile
export const updateRecruiterProfile = async (req, res, next) => {
  try {
    const { companyName, companyWebsite, industry, companySize, description, location, linkedinUrl } = req.body;

    let profile = await RecruiterProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new RecruiterProfile({ user: req.user.id, companyName: companyName || req.user.name });
    }

    if (companyName !== undefined) profile.companyName = companyName;
    if (companyWebsite !== undefined) profile.companyWebsite = companyWebsite;
    if (industry !== undefined) profile.industry = industry;
    if (companySize !== undefined) profile.companySize = companySize;
    if (description !== undefined) profile.description = description;
    if (location !== undefined) profile.location = location;
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Recruiter profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// Upload Resume
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a resume file' });
    }

    let profile = await CandidateProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new CandidateProfile({ user: req.user.id });
    }

    // Upload to Cloudinary / Local Fallback
    const uploadResult = await uploadToCloudinary(req.file.path, 'resumes');

    profile.resume = uploadResult.url;
    profile.resumeOriginalName = req.file.originalname;
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully',
      resumeUrl: uploadResult.url,
      resumeOriginalName: req.file.originalname,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// Upload Company Logo / User Avatar
export const uploadAvatarOrLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file' });
    }

    const uploadResult = await uploadToCloudinary(req.file.path, 'logos_avatars');

    if (req.user.role === 'Recruiter') {
      const profile = await RecruiterProfile.findOne({ user: req.user.id });
      if (profile) {
        profile.companyLogo = uploadResult.url;
        await profile.save();
      }
      return res.status(200).json({
        success: true,
        message: 'Company logo uploaded successfully',
        logoUrl: uploadResult.url,
      });
    } else {
      // For general or candidate users (if storing avatar on User or Profile)
      // For simplicity, we can update the CandidateProfile or just return the URL
      return res.status(200).json({
        success: true,
        message: 'Avatar uploaded successfully',
        avatarUrl: uploadResult.url,
      });
    }
  } catch (error) {
    next(error);
  }
};

// Admin: Get All Users
export const getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};

    const users = await User.find(query);
    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Update User Status (Suspend/Activate)
export const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Active', 'Suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.status = status;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User account is now ${status}`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Delete User
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete role profiles
    if (user.role === 'Candidate') {
      await CandidateProfile.findOneAndDelete({ user: id });
    } else if (user.role === 'Recruiter') {
      await RecruiterProfile.findOneAndDelete({ user: id });
    }

    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'User account and associated profile deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Get Platform Analytics
export const getPlatformAnalytics = async (req, res, next) => {
  try {
    const totalCandidates = await User.countDocuments({ role: 'Candidate' });
    const totalRecruiters = await User.countDocuments({ role: 'Recruiter' });
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Group applications by status for chart analytics
    const applicationsByStatus = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Group jobs by workplace setting
    const jobsByWorkplace = await Job.aggregate([
      { $group: { _id: '$workplace', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        totalCandidates,
        totalRecruiters,
        totalJobs,
        totalApplications,
        applicationsByStatus,
        jobsByWorkplace,
      },
    });
  } catch (error) {
    next(error);
  }
};
