import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2 text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-indigo-600 font-bold text-base shadow-sm">
                AI
              </div>
              <span className="text-lg font-bold text-white">RecruitFlow</span>
            </Link>
            <p className="text-sm text-slate-400">
              Modern AI recruitment infrastructure streamlining matching, interviews, and tracking for developers and enterprises.
            </p>
          </div>

          {/* Candidates links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-4">
              For Candidates
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/jobs" className="hover:text-white transition-colors">Search Jobs</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">Create Profile</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Candidate Login</Link>
              </li>
            </ul>
          </div>

          {/* Recruiters links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-4">
              For Employers
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/register?role=Recruiter" className="hover:text-white transition-colors">Post a Job</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Recruiter Portal</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">Enterprise Pricing</Link>
              </li>
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-4">
              Company
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">Contact Support</Link>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
          <p>© 2026 RecruitFlow. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-slate-400">Terms</a>
            <a href="#" className="hover:text-slate-400">Privacy</a>
            <a href="#" className="hover:text-slate-400">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
