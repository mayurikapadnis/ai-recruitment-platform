import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Send, Bookmark, Calendar, Award, Clock, MapPin, ExternalLink, ArrowRight,
  Eye, TrendingUp, Search, UserCheck, ShieldCheck, Briefcase, ChevronRight, Activity
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const CandidateDashboard = () => {
  const { user, profile } = useAuth();
  
  const [stats, setStats] = useState({
    applicationsCount: 0,
    savedJobsCount: 0,
    interviewsCount: 0,
    offersCount: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [latestJobs, setLatestJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [appsRes, savedRes, interviewsRes, jobsRes] = await Promise.all([
          api.get('/applications/candidate/all'),
          api.get('/jobs/saved/all'),
          api.get('/interviews/candidate/all'),
          api.get('/jobs'),
        ]);

        if (appsRes.data.success && savedRes.data.success && interviewsRes.data.success) {
          const apps = appsRes.data.applications;
          const interviews = interviewsRes.data.interviews;

          setStats({
            applicationsCount: apps.length,
            savedJobsCount: savedRes.data.count,
            interviewsCount: interviews.filter(i => i.status === 'Scheduled' || i.status === 'Rescheduled').length,
            offersCount: apps.filter(a => a.status === 'Offered').length,
          });

          setRecentApplications(apps.slice(0, 3));
          
          const upcoming = interviews
            .filter(i => (i.status === 'Scheduled' || i.status === 'Rescheduled') && new Date(i.date) > new Date())
            .slice(0, 2);
          setUpcomingInterviews(upcoming);
        }

        if (jobsRes.data.success) {
          setLatestJobs(jobsRes.data.jobs.slice(0, 3));
        }
      } catch (error) {
        console.error('Failed to load candidate dashboard stats:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Helper for deadline count (Unstop style)
  const getDaysRemaining = (createdAt) => {
    const createdDate = new Date(createdAt);
    const deadlineDate = new Date(createdDate.getTime() + 15 * 24 * 60 * 60 * 1000);
    const diffTime = deadlineDate - new Date();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 0 ? 'Closed' : `${diffDays} days left`;
  };

  const activityData = [
    { month: 'Jan', applications: 2 },
    { month: 'Feb', applications: 4 },
    { month: 'Mar', applications: 7 },
    { month: 'Apr', applications: 10 },
    { month: 'May', applications: 13 },
    { month: 'Jun', applications: stats.applicationsCount || 16 },
  ];

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  // Active pipelines status sequence (Unstop style stepper tracker)
  const latestApp = recentApplications[0];

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-900 to-slate-950 p-6 sm:p-8 text-white relative overflow-hidden shadow-xl shadow-slate-200/50">
        <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-505/10 rounded-full translate-x-20 -translate-y-20 blur-3xl"></div>
        <div className="relative z-10 space-y-2 max-w-xl">
          <span className="text-[10px] tracking-wider uppercase font-extrabold text-indigo-300 bg-indigo-500/20 px-3 py-1 rounded-full border border-indigo-500/30">
            Developer Space
          </span>
          <h1 className="text-2xl font-extrabold sm:text-3xl tracking-tight">Welcome back, {user?.name}!</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
            Explore active hackathons and open job opportunities. Keep your portfolio profile completed to secure direct callbacks from recruiters.
          </p>
        </div>
      </div>

      {/* Main Two-Column Page Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* LEFT COLUMN: LinkedIn Style Profile Summary Sidebar */}
        <div className="w-full lg:w-3/12 space-y-6">
          
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col">
            {/* Mock background banner */}
            <div className="h-16 bg-gradient-to-r from-indigo-500 to-indigo-650"></div>
            
            {/* User Avatar */}
            <div className="px-5 pb-5 -mt-8 flex-grow flex flex-col items-center text-center">
              <div className="h-16 w-16 rounded-full bg-white p-1 border border-slate-200 shadow-sm flex items-center justify-center font-bold text-xl text-slate-700">
                <span className="h-full w-full rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              
              <h3 className="text-sm font-bold text-slate-900 mt-3">{user?.name}</h3>
              <p className="text-[11px] font-semibold text-indigo-600 truncate max-w-full">
                {profile?.title || 'Senior Software Developer'}
              </p>
              
              <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {profile?.bio || 'MERN full-stack developer eager to resolve complex architectures.'}
              </p>
            </div>

            {/* LinkedIn-style metrics block */}
            <div className="border-t border-slate-100 divide-y divide-slate-100 text-[10px] text-slate-500 font-semibold">
              <div className="px-5 py-3 flex justify-between items-center hover:bg-slate-50 cursor-pointer">
                <div className="flex items-center space-x-1">
                  <Eye className="h-3.5 w-3.5 text-slate-400" />
                  <span>Who viewed your profile</span>
                </div>
                <span className="text-slate-800 font-extrabold">42</span>
              </div>
              <div className="px-5 py-3 flex justify-between items-center hover:bg-slate-50 cursor-pointer">
                <div className="flex items-center space-x-1">
                  <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                  <span>Search appearances</span>
                </div>
                <span className="text-slate-800 font-extrabold">115</span>
              </div>
            </div>
            
            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
              <Link to="/candidate/profile" className="text-[10px] font-bold text-indigo-600 hover:underline">
                Edit LinkedIn/Unstop Profile
              </Link>
            </div>
          </div>

          {/* Quick links block */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">My Shortcuts</h4>
            <div className="space-y-1 text-xs font-semibold text-slate-650">
              <Link to="/candidate/resume" className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                <span>Manage CV/Resume</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <Link to="/candidate/saved" className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                <span>Bookmarked Jobs</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <Link to="/jobs" className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                <span>Explore Open Vacancies</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Steppers, Metrics and Jobs */}
        <div className="w-full lg:w-9/12 space-y-6">
          
          {/* Funnel stats counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Applications</span>
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-slate-900">{stats.applicationsCount}</span>
                <Send className="h-4.5 w-4.5 text-indigo-600" />
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Saved Jobs</span>
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-slate-900">{stats.savedJobsCount}</span>
                <Bookmark className="h-4.5 w-4.5 text-sky-650" />
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Interviews</span>
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-slate-900">{stats.interviewsCount}</span>
                <Calendar className="h-4.5 w-4.5 text-amber-500" />
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Offer Letters</span>
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-slate-900">{stats.offersCount}</span>
                <Award className="h-4.5 w-4.5 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* Unstop-style active application status stepper tracker */}
          {latestApp && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold text-slate-800">Active Application Funnel</h3>
                  <p className="text-[10px] text-slate-455">Progress of your application: <strong>{latestApp.job?.title}</strong> at <strong>{latestApp.job?.company?.companyName}</strong></p>
                </div>
                <Link to="/candidate/applications" className="text-[10px] font-bold text-indigo-650 hover:underline">
                  Track full log
                </Link>
              </div>

              {/* Stepper bar */}
              <div className="grid grid-cols-4 gap-2 pt-2 text-[10px] font-bold text-center">
                {/* Step 1: Applied */}
                <div className="space-y-2">
                  <div className="h-2 rounded bg-indigo-600 w-full"></div>
                  <span className="text-slate-800 block">Applied</span>
                </div>
                {/* Step 2: Shortlisted */}
                <div className="space-y-2">
                  <div className={`h-2 rounded w-full ${
                    ['Shortlisted', 'Interviewing', 'Offered'].includes(latestApp.status) 
                      ? 'bg-indigo-600' 
                      : 'bg-slate-200'
                  }`}></div>
                  <span className={['Shortlisted', 'Interviewing', 'Offered'].includes(latestApp.status) ? 'text-slate-800' : 'text-slate-400'}>Shortlisted</span>
                </div>
                {/* Step 3: Interviewing */}
                <div className="space-y-2">
                  <div className={`h-2 rounded w-full ${
                    ['Interviewing', 'Offered'].includes(latestApp.status) 
                      ? 'bg-indigo-600' 
                      : 'bg-slate-200'
                  }`}></div>
                  <span className={['Interviewing', 'Offered'].includes(latestApp.status) ? 'text-slate-800' : 'text-slate-400'}>Interviewing</span>
                </div>
                {/* Step 4: Outcome */}
                <div className="space-y-2">
                  <div className={`h-2 rounded w-full ${
                    latestApp.status === 'Offered' ? 'bg-emerald-500' : 
                    latestApp.status === 'Rejected' ? 'bg-rose-500' : 'bg-slate-200'
                  }`}></div>
                  <span className={
                    latestApp.status === 'Offered' ? 'text-emerald-600 font-extrabold' : 
                    latestApp.status === 'Rejected' ? 'text-rose-500 font-extrabold' : 
                    'text-slate-400'
                  }>Outcome</span>
                </div>
              </div>
            </div>
          )}

          {/* Unstop Style Latest Job openings card deck */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Latest Opportunities</h3>
                <p className="text-[10px] text-slate-455">Apply before registration deadlines close.</p>
              </div>
              
              <Link to="/jobs" className="text-xs font-semibold text-indigo-650 hover:underline flex items-center space-x-1">
                <span>View all listings</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {latestJobs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No opportunities listed.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {latestJobs.map((job) => {
                  const companyName = job.company?.companyName || 'Unknown Company';
                  const daysLeft = getDaysRemaining(job.createdAt);

                  return (
                    <div key={job._id} className="border border-slate-100 rounded-xl p-4 flex flex-col justify-between hover:border-slate-350 transition-colors bg-slate-50/20">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className={`text-[8px] px-2 py-0.5 rounded font-extrabold uppercase ${
                            daysLeft.includes('Closed') ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-705'
                          }`}>
                            {daysLeft}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{job.title}</h4>
                        <p className="text-[10px] text-slate-455 font-semibold mt-0.5">{companyName}</p>
                        
                        <div className="flex flex-wrap gap-1 mt-2">
                          <span className="bg-slate-100 text-slate-500 text-[8px] font-bold px-1.5 py-0.5 rounded">{job.workplace}</span>
                          <span className="bg-slate-100 text-slate-500 text-[8px] font-bold px-1.5 py-0.5 rounded">{job.type}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 mt-4 flex justify-between items-center text-[10px] font-bold">
                        <span className="text-slate-500 font-semibold">{job.location}</span>
                        <Link to="/jobs" className="text-indigo-600 hover:underline">Apply Now</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Row components details: Recent Applications & Upcoming Interviews */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Recent Applications */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-slate-800">Recent Applications</h3>
                <Link to="/candidate/applications" className="text-xs font-semibold text-indigo-650 hover:underline">
                  View all
                </Link>
              </div>

              {recentApplications.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No applications submitted yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentApplications.map((app) => (
                    <div key={app._id} className="py-3 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{app.job?.title || 'Job Listing'}</h4>
                        <p className="text-[10px] text-slate-455 mt-0.5">{app.job?.company?.companyName || 'Unknown'}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-bold ${
                          app.status === 'Offered' ? 'bg-emerald-50 text-emerald-700' :
                          app.status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                          app.status === 'Interviewing' ? 'bg-amber-50 text-amber-700' :
                          app.status === 'Shortlisted' ? 'bg-indigo-50 text-indigo-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {app.status}
                        </span>
                        <Link to={`/candidate/applications`} className="text-slate-400 hover:text-slate-650">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Interviews */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-slate-800">Upcoming Interviews</h3>
                <Link to="/candidate/interviews" className="text-xs font-semibold text-indigo-650 hover:underline">
                  Schedule log
                </Link>
              </div>

              {upcomingInterviews.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No upcoming interviews scheduled.</p>
              ) : (
                <div className="space-y-3">
                  {upcomingInterviews.map((int) => (
                    <div key={int._id} className="flex space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div className="h-9 w-9 shrink-0 rounded-lg bg-indigo-50 text-indigo-650 flex flex-col items-center justify-center">
                        <Calendar className="h-4 w-4" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{int.title}</h4>
                        <p className="text-[10px] text-slate-455 mt-0.5">{int.job?.title} at {int.company?.companyName}</p>
                        
                        <div className="flex items-center space-x-3 mt-1.5 text-[9px] text-slate-400 font-bold">
                          <span className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span>{new Date(int.date).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{int.type}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Trend Area Chart (LinkedIn style engagement graph) */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-4">Application Trends & Activity</h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="applications" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorApps)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default CandidateDashboard;
