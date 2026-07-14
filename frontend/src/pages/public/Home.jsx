import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, CheckCircle2, ShieldCheck, Briefcase, FileSearch } from 'lucide-react';

const Home = () => {
  const stats = [
    { number: '12K+', label: 'Active Developers' },
    { number: '450+', label: 'Tech Enterprises' },
    { number: '2.5K+', label: 'Successful Placements' },
    { number: '45%', label: 'Shorter Hiring Cycle' },
  ];

  const features = [
    {
      title: 'Smart Job Matching',
      desc: 'Algorithm matches candidate profiles with requirements automatically, ensuring minimal resume review delays.',
      icon: Briefcase,
    },
    {
      title: 'Structured Interview Streams',
      desc: 'Schedule, review, and collect rating feedback under unified dashboards for Candidates and Recruiters.',
      icon: CheckCircle2,
    },
    {
      title: 'Transparent Lifecycle Tracking',
      desc: 'Real-time status history tracking on all active applications from submission to final offer release.',
      icon: FileSearch,
    },
    {
      title: 'Enterprise-grade Security',
      desc: 'Robust role-based authorization protocols, secure file storage, and data validation layers.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <span className="inline-flex items-center space-x-1.5 rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
              ⚡ Platform Foundation Active
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
              Connect Top Developers with{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Leading Tech Companies
              </span>
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Our modern recruitment infrastructure automates job listings, applications, schedules, and workflows. Build your profile, upload your resume, and connect instantly.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
              <Link
                to="/jobs"
                className="inline-flex items-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-xl transition-all"
              >
                <Search className="h-5 w-5" />
                <span>Search Tech Jobs</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center space-x-1 rounded-xl bg-white border border-slate-200 px-6 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all"
              >
                <span>Get Started Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-indigo-950 px-6 py-12 sm:px-12 sm:py-16 shadow-xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y divide-indigo-800/40 md:divide-y-0 md:divide-x divide-indigo-800/40">
            {stats.map((stat, idx) => (
              <div key={stat.label} className={`pt-6 md:pt-0 ${idx === 0 ? '' : ''}`}>
                <p className="text-3xl font-extrabold text-white sm:text-4xl">{stat.number}</p>
                <p className="text-sm font-semibold text-indigo-200 mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Complete Recruiting Operations, Simplified.
          </h2>
          <p className="text-slate-500">
            Everything you need to apply, review, schedule, and track candidates in one cohesive workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="group relative rounded-2xl bg-white border border-slate-150 p-6 shadow-sm hover:shadow-md hover:border-slate-350 transition-all"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-500 line-clamp-4">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dynamic CTA */}
      <section className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to find your next tech destination?
          </h2>
          <p className="text-lg text-indigo-200 max-w-xl mx-auto">
            Candidates can create profiles, customize resumes, and apply with a click. Companies can post listings and start matching candidates.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/register?role=Candidate"
              className="rounded-xl bg-white px-6 py-3 text-base font-semibold text-indigo-950 hover:bg-slate-100 transition-all"
            >
              Sign Up as Candidate
            </Link>
            <Link
              to="/register?role=Recruiter"
              className="rounded-xl border border-indigo-500/30 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-800/40 transition-all"
            >
              Post jobs as Employer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
