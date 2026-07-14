import Application from '../models/Application.js';
import Job from '../models/Job.js';
import CandidateProfile from '../models/CandidateProfile.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import Notification from '../models/Notification.js';
import sendEmail from '../config/nodemailer.js';
import { uploadToCloudinary } from '../services/cloudinaryService.js';

// Apply for a Job
export const applyJob = async (req, res, next) => {
  try {
    const jobId = req.params.jobId;
    const { coverLetter } = req.body;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.status === 'Closed') {
      return res.status(400).json({ success: false, message: 'Job posting is closed' });
    }

    // Check if candidate already applied
    const alreadyApplied = await Application.findOne({ job: jobId, candidate: req.user.id });
    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    }

    let resumeUrl = '';
    let resumeName = '';

    if (req.file) {
      // Custom resume uploaded for this application
      const uploadResult = await uploadToCloudinary(req.file.path, 'resumes');
      resumeUrl = uploadResult.url;
      resumeName = req.file.originalname;
    } else {
      // Use profile resume
      const profile = await CandidateProfile.findOne({ user: req.user.id });
      if (!profile || !profile.resume) {
        return res.status(400).json({ success: false, message: 'Please upload a resume file or complete your profile resume' });
      }
      resumeUrl = profile.resume;
      resumeName = profile.resumeOriginalName || 'Resume.pdf';
    }

    const application = await Application.create({
      job: jobId,
      candidate: req.user.id,
      resume: resumeUrl,
      resumeOriginalName: resumeName,
      coverLetter,
    });

    // Notify Recruiter
    await Notification.create({
      user: job.recruiter,
      title: 'New Job Application',
      message: `A candidate has applied for the job: ${job.title}`,
      type: 'info',
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// Get Candidate Applications
export const getCandidateApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidate: req.user.id })
      .populate({
        path: 'job',
        select: 'title location type workplace recruiter',
        populate: {
          path: 'recruiter',
          select: 'name email',
        },
      })
      .sort({ createdAt: -1 });

    // Populate company profiles manually
    const populatedApps = await Promise.all(
      applications.map(async (app) => {
        const appObj = app.toObject();
        if (appObj.job && appObj.job.recruiter) {
          const companyProfile = await RecruiterProfile.findOne({ user: appObj.job.recruiter._id });
          appObj.job.company = companyProfile || { companyName: 'Unknown Company' };
        }
        return appObj;
      })
    );

    res.status(200).json({
      success: true,
      count: populatedApps.length,
      applications: populatedApps,
    });
  } catch (error) {
    next(error);
  }
};

// Get Applicants for a Job (Recruiter Only)
export const getJobApplicants = async (req, res, next) => {
  try {
    const jobId = req.params.jobId;

    // Verify job belongs to recruiter
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view applicants for this job' });
    }

    const applicants = await Application.find({ job: jobId })
      .populate('candidate', 'name email')
      .sort({ createdAt: -1 });

    const applicantsWithProfiles = await Promise.all(
      applicants.map(async (app) => {
        const profile = await CandidateProfile.findOne({ user: app.candidate._id });
        const appObj = app.toObject();
        appObj.candidateProfile = profile || {};
        return appObj;
      })
    );

    res.status(200).json({
      success: true,
      count: applicantsWithProfiles.length,
      applicants: applicantsWithProfiles,
    });
  } catch (error) {
    next(error);
  }
};

// Update Application Status (Recruiter Only)
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, feedback } = req.body;
    const application = await Application.findById(req.params.id)
      .populate('candidate', 'name email')
      .populate('job', 'title recruiter');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Verify ownership
    if (application.job.recruiter.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this application' });
    }

    if (!['Shortlisted', 'Interviewing', 'Offered', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status value' });
    }

    application.status = status;
    if (feedback) application.feedback = feedback;

    // Push into status history
    application.history.push({
      status,
      notes: feedback || `Application status updated to ${status}`,
    });

    await application.save();

    // Create Notification for Candidate
    await Notification.create({
      user: application.candidate._id,
      title: 'Application Status Update',
      message: `Your application for "${application.job.title}" has been updated to: ${status}`,
      type: status === 'Rejected' ? 'error' : status === 'Offered' ? 'success' : 'info',
    });

    // Send Email to Candidate
    await sendEmail({
      to: application.candidate.email,
      subject: `Application Update: ${application.job.title}`,
      text: `Hello ${application.candidate.name},\n\nYour application for the position of "${application.job.title}" has been updated to: ${status}.\n\nFeedback/Notes: ${feedback || 'None'}\n\nBest regards,\nRecruitment Team`,
      html: `<p>Hello <strong>${application.candidate.name}</strong>,</p>
             <p>Your application for the position of <strong>"${application.job.title}"</strong> has been updated to: <strong>${status}</strong>.</p>
             ${feedback ? `<p><strong>Feedback/Notes:</strong> ${feedback}</p>` : ''}
             <br><p>Best regards,<br>Recruitment Team</p>`,
    });

    res.status(200).json({
      success: true,
      message: `Application status updated to ${status}`,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// Get Application Details (Candidate or Recruiter)
export const getApplicationDetails = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('candidate', 'name email')
      .populate({
        path: 'job',
        populate: {
          path: 'recruiter',
          select: 'name email',
        },
      });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Verify authorized party
    const isCandidate = application.candidate._id.toString() === req.user.id;
    const isRecruiter = application.job.recruiter._id.toString() === req.user.id;
    const isAdmin = req.user.role === 'Admin';

    if (!isCandidate && !isRecruiter && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this application' });
    }

    const appObj = application.toObject();
    
    // Attach profile details
    const candidateProfile = await CandidateProfile.findOne({ user: application.candidate._id });
    appObj.candidateProfile = candidateProfile || {};

    const recruiterProfile = await RecruiterProfile.findOne({ user: application.job.recruiter._id });
    appObj.job.company = recruiterProfile || { companyName: 'Unknown Company' };

    res.status(200).json({
      success: true,
      application: appObj,
    });
  } catch (error) {
    next(error);
  }
};
