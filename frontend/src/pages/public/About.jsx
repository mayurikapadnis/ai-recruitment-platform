import React from 'react';
import { Target, Heart, Award, ArrowUpRight } from 'lucide-react';

const About = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Header Section */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="text-sm font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            Our Mission
          </span>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
            Streamlining Tech Recruiting Operations
          </h1>
          <p className="text-lg text-slate-600">
            We build modern MERN-stack software foundations to remove hiring friction, connecting talented engineers with leading companies under clean UI dashboards.
          </p>
        </div>

        {/* Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Target className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Laser Focused</h3>
            <p className="text-sm text-slate-500">
              We design specialized workflows specifically for software development roles, tailoring tech stack indicators and resume processing tools.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Heart className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Developer First</h3>
            <p className="text-sm text-slate-500">
              We empower developers to control their profiles, upload resumes directly to Cloudinary, track interview stages, and secure listings.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Enterprise Grade</h3>
            <p className="text-sm text-slate-500">
              Fully validated input formats, robust password hashing with bcrypt, role-based authorization check middleware, and secure databases.
            </p>
          </div>
        </div>

        {/* Team Section Placeholder */}
        <div className="bg-gradient-to-r from-indigo-900 to-slate-950 text-white rounded-2xl p-8 sm:p-12 shadow-xl space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold sm:text-3xl">Architecting Next-Gen Job Matching</h2>
            <p className="text-slate-300 mt-2 text-sm sm:text-base leading-relaxed">
              We started RecruitFlow with a simple goal: build an open, customizable, and high-performance recruitment portal. We provide a clean foundation ready to integrate advanced AI matchmaking algorithms, custom resume parsers, and interactive interview widgets.
            </p>
          </div>
          <hr className="border-slate-800" />
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-sm text-slate-400">Database Engine</p>
              <p className="text-base font-semibold text-white">MongoDB Atlas & Mongoose</p>
            </div>
            <div className="h-8 w-px bg-slate-850 hidden sm:block"></div>
            <div>
              <p className="text-sm text-slate-400">Server Stack</p>
              <p className="text-base font-semibold text-white">Node.js, Express & JWT Auth</p>
            </div>
            <div className="h-8 w-px bg-slate-850 hidden sm:block"></div>
            <div>
              <p className="text-sm text-slate-400">Frontend UI</p>
              <p className="text-base font-semibold text-white">React 19 & Tailwind CSS v4</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default About;
