import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Applied', 'Shortlisted', 'Interviewing', 'Offered', 'Rejected'],
    required: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  notes: {
    type: String,
    trim: true,
  },
});

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resume: {
      type: String, // Cloudinary URL or local path reference
      required: [true, 'Resume is required for job application'],
    },
    resumeOriginalName: {
      type: String,
    },
    coverLetter: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Interviewing', 'Offered', 'Rejected'],
      default: 'Applied',
    },
    feedback: {
      type: String,
      trim: true,
    },
    history: [statusHistorySchema],
  },
  {
    timestamps: true,
  }
);

// Auto-populate first application history entry on save
applicationSchema.pre('save', function (next) {
  if (this.isNew) {
    this.history.push({
      status: 'Applied',
      notes: 'Application submitted successfully.',
    });
  }
  next();
});

const Application = mongoose.model('Application', applicationSchema);
export default Application;
