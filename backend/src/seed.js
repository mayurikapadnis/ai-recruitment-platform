import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import CandidateProfile from './models/CandidateProfile.js';
import RecruiterProfile from './models/RecruiterProfile.js';
import Job from './models/Job.js';
import Application from './models/Application.js';
import Interview from './models/Interview.js';
import Notification from './models/Notification.js';

dotenv.config();

const seedData = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Database connected successfully.');

    // 1) Clear existing data
    console.log('Clearing existing collections...');
    await User.deleteMany({});
    await CandidateProfile.deleteMany({});
    await RecruiterProfile.deleteMany({});
    await Job.deleteMany({});
    await Application.deleteMany({});
    await Interview.deleteMany({});
    await Notification.deleteMany({});
    console.log('Collections cleared.');

    // 2) Create Users
    console.log('Creating users...');
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@recruitflow.com',
      password: 'admin123',
      role: 'Admin',
    });

    const recruiterUser = await User.create({
      name: 'Sarah Connor',
      email: 'recruiter@recruitflow.com',
      password: 'recruiter123',
      role: 'Recruiter',
    });

    const candidateUser = await User.create({
      name: 'Alex Mercer',
      email: 'candidate@recruitflow.com',
      password: 'candidate123',
      role: 'Candidate',
    });

    console.log('Users created:');
    console.log('- Admin: admin@recruitflow.com (admin123)');
    console.log('- Recruiter: recruiter@recruitflow.com (recruiter123)');
    console.log('- Candidate: candidate@recruitflow.com (candidate123)');

    // 3) Create Profiles
    console.log('Creating profiles...');
    await RecruiterProfile.create({
      user: recruiterUser._id,
      companyName: 'SkyNet Solutions',
      companyWebsite: 'https://skynet.io',
      industry: 'Artificial Intelligence & Robotics',
      companySize: '201-500',
      description: 'Building the future of automation and defense networks. Specializing in neural networking architectures.',
      location: 'Los Angeles, CA',
      linkedinUrl: 'https://linkedin.com/company/skynet-solutions',
    });

    const candidateProf = await CandidateProfile.create({
      user: candidateUser._id,
      title: 'Senior MERN Developer',
      bio: 'Enthusiastic full-stack engineer with 6+ years of experience constructing scalable web infrastructure using React, Node.js, Express, and databases like MongoDB and PostgreSQL.',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'JavaScript', 'TypeScript', 'Jest'],
      experience: [
        {
          company: 'Cyberdyne Systems',
          role: 'Full Stack Engineer',
          startDate: new Date('2022-01-15'),
          endDate: new Date('2024-05-30'),
          current: false,
          description: 'Constructed automated tracking widgets and data processing pipelines. Promoted from Junior to Mid Stack engineer.',
        },
        {
          company: 'Freelance Tech',
          role: 'Lead Developer',
          startDate: new Date('2024-06-01'),
          current: true,
          description: 'Managing remote client deliveries, maintaining MERN codebases, and optimizing Docker deployments.',
        }
      ],
      education: [
        {
          school: 'University of California, Berkeley',
          degree: 'Bachelor of Science',
          fieldOfStudy: 'Computer Science',
          startDate: new Date('2017-09-01'),
          endDate: new Date('2021-06-15'),
          current: false,
        }
      ],
      portfolioUrl: 'https://alexmercer.dev',
      githubUrl: 'https://github.com/alexmercer',
      linkedinUrl: 'https://linkedin.com/in/alexmercer',
    });

    console.log('Profiles created successfully.');

    // 4) Create Job listings
    console.log('Creating job listings...');
    const job1 = await Job.create({
      recruiter: recruiterUser._id,
      title: 'Senior MERN Stack Architect',
      description: `We are looking for a talented Full Stack Architect to lead the construction of our automated resource manager.

You will design core API nodes, configure security modules, and maintain React responsive control panels.`,
      requirements: [
        '5+ years experience working with Node.js and React.',
        'Strong query optimization experience with Mongoose/MongoDB.',
        'Experience deploying architectures using AWS or Docker container networks.',
        'Understanding of JWT session management protocols.'
      ],
      responsibilities: [
        'Write clean, well-tested code in ES6 JavaScript.',
        'Participate in code review sprints and pair-programming sessions.',
        'Collaborate with product designers to design intuitive dashboard components.'
      ],
      skillsRequired: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT', 'REST APIs'],
      location: 'Los Angeles, CA',
      type: 'Full-time',
      workplace: 'Hybrid',
      salaryRange: { min: 110000, max: 155000, currency: 'USD' },
      experienceLevel: 'Senior Level',
      status: 'Open',
    });

    const job2 = await Job.create({
      recruiter: recruiterUser._id,
      title: 'Junior Backend Integrator',
      description: `Join our team to maintain backend routing models, integrate external SMTP endpoints, and optimize file streaming handlers.`,
      requirements: [
        '1-2 years experience with Express.js.',
        'Basic database structuring under Mongoose.',
        'Eagerness to learn cloud deployment tools.'
      ],
      responsibilities: [
        'Maintain REST controller routes.',
        'Debug system error codes and implement validation checkers.'
      ],
      skillsRequired: ['Node.js', 'Express', 'Mongoose', 'REST APIs'],
      location: 'Remote',
      type: 'Full-time',
      workplace: 'Remote',
      salaryRange: { min: 65000, max: 85000, currency: 'USD' },
      experienceLevel: 'Entry Level',
      status: 'Open',
    });

    const job3 = await Job.create({
      recruiter: recruiterUser._id,
      title: 'UI/UX React developer',
      description: `We need a front-end specialist to build pixel-perfect responsive layouts, configure CSS frameworks, and implement fluid animations using Framer Motion.`,
      requirements: [
        '3+ years experience styling with Tailwind CSS or CSS Modules.',
        'Strong visual aesthetics design skills.',
        'Experience building customizable dashboard systems.'
      ],
      responsibilities: [
        'Build custom UI tables, sidebar navigations, and charts widgets.',
        'Optimize page loading speeds and accessibility tags.'
      ],
      skillsRequired: ['React', 'Tailwind CSS', 'Framer Motion', 'Lucide Icons'],
      location: 'Los Angeles, CA',
      type: 'Contract',
      workplace: 'On-site',
      salaryRange: { min: 90000, max: 120000, currency: 'USD' },
      experienceLevel: 'Mid Level',
      status: 'Open',
    });

    console.log('Job listings created successfully.');

    // 5) Create a saved job link for the candidate
    candidateProf.savedJobs.push(job2._id);
    await candidateProf.save();
    console.log('Bookmarked "Junior Backend Integrator" job for Candidate.');

    console.log('\n================ SEED DATA COMPLETED ================');
    console.log('Database successfully seeded with fresh testing records.');
    console.log('=====================================================\n');

    await mongoose.disconnect();
    console.log('Database disconnected. Seed process finished.');
    process.exit(0);
  } catch (error) {
    console.error('Seed execution error:', error.message);
    process.exit(1);
  }
};

seedData();
