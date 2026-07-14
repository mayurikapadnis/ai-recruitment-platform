import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

// Public Pages
import Home from '../pages/public/Home';
import About from '../pages/public/About';
import Contact from '../pages/public/Contact';
import Jobs from '../pages/public/Jobs';

// Auth Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';

// Candidate Pages
import CandidateDashboard from '../pages/candidate/Dashboard';
import CandidateProfile from '../pages/candidate/Profile';
import ResumeUpload from '../pages/candidate/ResumeUpload';
import CandidateApplications from '../pages/candidate/Applications';
import SavedJobs from '../pages/candidate/SavedJobs';
import CandidateInterviews from '../pages/candidate/Interviews';
import CandidateNotifications from '../pages/candidate/Notifications';

// Recruiter Pages
import RecruiterDashboard from '../pages/recruiter/Dashboard';
import PostJob from '../pages/recruiter/PostJob';
import ManageJobs from '../pages/recruiter/ManageJobs';
import CompanyProfile from '../pages/recruiter/CompanyProfile';
import RecruiterInterviews from '../pages/recruiter/Interviews';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import AdminUsers from '../pages/admin/Users';
import AdminJobs from '../pages/admin/Jobs';
import AdminAnalytics from '../pages/admin/Analytics';

const AppRoutes = () => {
  return (
    <Routes>
      
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/jobs" element={<Jobs />} />
      </Route>

      {/* Auth Pages */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Candidate Dashboard Portal */}
      <Route
        path="/candidate"
        element={
          <ProtectedRoute allowedRoles={['Candidate']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<CandidateDashboard />} />
        <Route path="profile" element={<CandidateProfile />} />
        <Route path="resume" element={<ResumeUpload />} />
        <Route path="applications" element={<CandidateApplications />} />
        <Route path="saved" element={<SavedJobs />} />
        <Route path="interviews" element={<CandidateInterviews />} />
        <Route path="notifications" element={<CandidateNotifications />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Recruiter Dashboard Portal */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute allowedRoles={['Recruiter']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<RecruiterDashboard />} />
        <Route path="post-job" element={<PostJob />} />
        <Route path="manage-jobs" element={<ManageJobs />} />
        <Route path="profile" element={<CompanyProfile />} />
        <Route path="interviews" element={<RecruiterInterviews />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Admin Dashboard Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
};

export default AppRoutes;
