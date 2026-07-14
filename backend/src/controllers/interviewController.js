import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import sendEmail from '../config/nodemailer.js';

// Schedule Interview
export const scheduleInterview = async (req, res, next) => {
  try {
    const { applicationId, title, date, duration, type, meetingLink, location, notes } = req.body;

    const application = await Application.findById(applicationId)
      .populate('candidate', 'name email')
      .populate('job', 'title recruiter');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Verify ownership
    if (application.job.recruiter.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to schedule interview for this application' });
    }

    const interview = await Interview.create({
      application: applicationId,
      job: application.job._id,
      candidate: application.candidate._id,
      recruiter: req.user.id,
      title,
      date,
      duration,
      type,
      meetingLink,
      location,
      notes,
    });

    // Update application status to Interviewing
    application.status = 'Interviewing';
    application.history.push({
      status: 'Interviewing',
      notes: `Interview scheduled: "${title}" on ${new Date(date).toLocaleString()}`,
    });
    await application.save();

    // Create Notification
    await Notification.create({
      user: application.candidate._id,
      title: 'Interview Scheduled',
      message: `An interview "${title}" has been scheduled for "${application.job.title}" on ${new Date(date).toLocaleString()}`,
      type: 'warning',
    });

    // Send Email
    const details = type === 'Virtual' ? `Meeting Link: ${meetingLink || 'To be shared'}` : `Location: ${location || 'To be shared'}`;
    await sendEmail({
      to: application.candidate.email,
      subject: `Interview Scheduled: ${title}`,
      text: `Hello ${application.candidate.name},\n\nAn interview has been scheduled for your application for "${application.job.title}".\n\nDetails:\nTitle: ${title}\nDate/Time: ${new Date(date).toLocaleString()}\nType: ${type}\n${details}\nNotes: ${notes || 'None'}\n\nBest regards,\nRecruitment Team`,
      html: `<p>Hello <strong>${application.candidate.name}</strong>,</p>
             <p>An interview has been scheduled for your application for <strong>"${application.job.title}"</strong>.</p>
             <ul>
               <li><strong>Title:</strong> ${title}</li>
               <li><strong>Date & Time:</strong> ${new Date(date).toLocaleString()}</li>
               <li><strong>Type:</strong> ${type}</li>
               <li><strong>${type === 'Virtual' ? 'Meeting Link' : 'Location'}:</strong> ${type === 'Virtual' ? `<a href="${meetingLink}">${meetingLink}</a>` : location}</li>
             </ul>
             ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
             <br><p>Best regards,<br>Recruitment Team</p>`,
    });

    res.status(201).json({
      success: true,
      message: 'Interview scheduled successfully',
      interview,
    });
  } catch (error) {
    next(error);
  }
};

// Get Candidate Interviews
export const getCandidateInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ candidate: req.user.id })
      .populate('job', 'title location workplace')
      .populate('recruiter', 'name email')
      .sort({ date: 1 });

    const populatedInterviews = await Promise.all(
      interviews.map(async (info) => {
        const infoObj = info.toObject();
        if (infoObj.recruiter) {
          const companyProfile = await RecruiterProfile.findOne({ user: infoObj.recruiter._id });
          infoObj.company = companyProfile || { companyName: 'Unknown Company' };
        }
        return infoObj;
      })
    );

    res.status(200).json({
      success: true,
      count: populatedInterviews.length,
      interviews: populatedInterviews,
    });
  } catch (error) {
    next(error);
  }
};

// Get Recruiter Interviews
export const getRecruiterInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ recruiter: req.user.id })
      .populate('job', 'title')
      .populate('candidate', 'name email')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    next(error);
  }
};

// Reschedule/Update Interview
export const updateInterview = async (req, res, next) => {
  try {
    let interview = await Interview.findById(req.params.id)
      .populate('candidate', 'name email')
      .populate('job', 'title');

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    // Verify ownership
    if (interview.recruiter.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this interview' });
    }

    const originalDate = interview.date;
    const { date, meetingLink, location, notes, title } = req.body;

    if (title) interview.title = title;
    if (date) interview.date = date;
    if (meetingLink) interview.meetingLink = meetingLink;
    if (location) interview.location = location;
    if (notes) interview.notes = notes;
    interview.status = 'Rescheduled';

    await interview.save();

    // If date changed, notify candidate
    if (date && new Date(date).getTime() !== new Date(originalDate).getTime()) {
      await Notification.create({
        user: interview.candidate._id,
        title: 'Interview Rescheduled',
        message: `Your interview for "${interview.job.title}" has been rescheduled to ${new Date(date).toLocaleString()}`,
        type: 'warning',
      });

      await sendEmail({
        to: interview.candidate.email,
        subject: `Interview Rescheduled: ${interview.title}`,
        text: `Hello ${interview.candidate.name},\n\nYour interview for "${interview.job.title}" has been rescheduled.\n\nNew Date/Time: ${new Date(date).toLocaleString()}\n\nBest regards,\nRecruitment Team`,
        html: `<p>Hello <strong>${interview.candidate.name}</strong>,</p>
               <p>Your interview for <strong>"${interview.job.title}"</strong> has been rescheduled.</p>
               <p><strong>New Date & Time:</strong> ${new Date(date).toLocaleString()}</p>
               <br><p>Best regards,<br>Recruitment Team</p>`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Interview updated successfully',
      interview,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel Interview
export const cancelInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id)
      .populate('candidate', 'name email')
      .populate('job', 'title');

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    // Verify ownership
    if (interview.recruiter.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this interview' });
    }

    interview.status = 'Cancelled';
    await interview.save();

    // Notify Candidate
    await Notification.create({
      user: interview.candidate._id,
      title: 'Interview Cancelled',
      message: `Your interview "${interview.title}" for "${interview.job.title}" has been cancelled.`,
      type: 'error',
    });

    await sendEmail({
      to: interview.candidate.email,
      subject: `Interview Cancelled: ${interview.title}`,
      text: `Hello ${interview.candidate.name},\n\nYour scheduled interview "${interview.title}" for "${interview.job.title}" has been cancelled.\n\nBest regards,\nRecruitment Team`,
      html: `<p>Hello <strong>${interview.candidate.name}</strong>,</p>
             <p>Your scheduled interview <strong>"${interview.title}"</strong> for <strong>"${interview.job.title}"</strong> has been cancelled.</p>
             <br><p>Best regards,<br>Recruitment Team</p>`,
    });

    res.status(200).json({
      success: true,
      message: 'Interview cancelled successfully',
      interview,
    });
  } catch (error) {
    next(error);
  }
};

// Submit Feedback/Complete Interview
export const submitFeedback = async (req, res, next) => {
  try {
    const { feedback, rating } = req.body;
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    // Verify ownership
    if (interview.recruiter.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to complete this interview' });
    }

    interview.feedback = feedback;
    interview.rating = rating;
    interview.status = 'Completed';

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Feedback submitted and interview completed',
      interview,
    });
  } catch (error) {
    next(error);
  }
};
