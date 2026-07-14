import Job from '../models/Job.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import CandidateProfile from '../models/CandidateProfile.js';

// Create Job
export const createJob = async (req, res, next) => {
  try {
    const { title, description, requirements, responsibilities, skillsRequired, location, type, workplace, salaryRange, experienceLevel } = req.body;

    const job = await Job.create({
      recruiter: req.user.id,
      title,
      description,
      requirements: requirements || [],
      responsibilities: responsibilities || [],
      skillsRequired: skillsRequired || [],
      location,
      type,
      workplace,
      salaryRange,
      experienceLevel,
    });

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Jobs (With Search and Filtering)
export const getAllJobs = async (req, res, next) => {
  try {
    const { search, location, type, workplace, experienceLevel } = req.query;
    const query = { status: 'Open' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skillsRequired: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (type) {
      query.type = type;
    }

    if (workplace) {
      query.workplace = workplace;
    }

    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    const jobs = await Job.find(query)
      .populate({
        path: 'recruiter',
        select: 'name email',
      })
      .sort({ createdAt: -1 });

    // Attach company profiles manually or via custom logic
    const jobsWithCompany = await Promise.all(
      jobs.map(async (job) => {
        const companyProfile = await RecruiterProfile.findOne({ user: job.recruiter._id });
        const jobObj = job.toObject();
        jobObj.company = companyProfile || { companyName: 'Unknown Company' };
        return jobObj;
      })
    );

    res.status(200).json({
      success: true,
      count: jobsWithCompany.length,
      jobs: jobsWithCompany,
    });
  } catch (error) {
    next(error);
  }
};

// Get Job By ID
export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name email');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const companyProfile = await RecruiterProfile.findOne({ user: job.recruiter._id });

    res.status(200).json({
      success: true,
      job,
      company: companyProfile || { companyName: 'Unknown Company' },
    });
  } catch (error) {
    next(error);
  }
};

// Update Job
export const updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Verify ownership
    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job' });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Job updated successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Job
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Verify ownership
    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job' });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Get Recruiter Jobs
export const getRecruiterJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// Candidate: Save Job
export const saveJob = async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Candidate profile not found' });
    }

    const jobId = req.params.id;
    if (profile.savedJobs.includes(jobId)) {
      return res.status(400).json({ success: false, message: 'Job already saved' });
    }

    profile.savedJobs.push(jobId);
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Job saved successfully',
      savedJobs: profile.savedJobs,
    });
  } catch (error) {
    next(error);
  }
};

// Candidate: Unsave Job
export const unsaveJob = async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Candidate profile not found' });
    }

    const jobId = req.params.id;
    profile.savedJobs = profile.savedJobs.filter((id) => id.toString() !== jobId);
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Job removed from saved list',
      savedJobs: profile.savedJobs,
    });
  } catch (error) {
    next(error);
  }
};

// Candidate: Get Saved Jobs
export const getSavedJobs = async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ user: req.user.id }).populate({
      path: 'savedJobs',
      populate: {
        path: 'recruiter',
        select: 'name email',
      },
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Candidate profile not found' });
    }

    // Attach company profiles manually
    const savedJobsWithCompany = await Promise.all(
      profile.savedJobs.map(async (job) => {
        const companyProfile = await RecruiterProfile.findOne({ user: job.recruiter._id });
        const jobObj = job.toObject();
        jobObj.company = companyProfile || { companyName: 'Unknown Company' };
        return jobObj;
      })
    );

    res.status(200).json({
      success: true,
      count: savedJobsWithCompany.length,
      jobs: savedJobsWithCompany,
    });
  } catch (error) {
    next(error);
  }
};
