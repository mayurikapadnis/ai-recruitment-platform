import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Briefcase, Users, Calendar, Clock, PlusSquare, ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  
  const [stats, setStats] = useState({
    activeJobsCount: 0,
    totalApplicantsCount: 0,
    interviewsScheduledCount: 0,
  });
  const [jobsData, setJobsData] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [jobsRes, interviewsRes] = await Promise.all([
          api.get('/jobs/recruiter/all'),
          api.get('/interviews/recruiter/all'),
        ]);

        if (jobsRes.data.success && interviewsRes.data.success) {
          const recruiterJobs = jobsRes.data.jobs;
          const interviews = interviewsRes.data.interviews;

          // Fetch applicants count per job
          let totalAppsCount = 0;
          const jobsChartData = [];
          const recentAppsList = [];

          const jobPromises = recruiterJobs.map(async (job) => {
            const appsRes = await api.get(`/applications/job/${job._id}`);
            if (appsRes.data.success) {
              const count = appsRes.data.count;
              totalAppsCount += count;
              
              jobsChartData.push({
                name: job.title.substring(0, 15) + (job.title.length > 15 ? '...' : ''),
                applicants: count,
              });

              appsRes.data.applicants.forEach((app) => {
                recentAppsList.push({
                  ...app,
                  jobTitle: job.title,
                });
              });
            }
          });

          await Promise.all(jobPromises);

          setStats({
            activeJobsCount: recruiterJobs.filter(j => j.status === 'Open').length,
            totalApplicantsCount: totalAppsCount,
            interviewsScheduledCount: interviews.filter(i => i.status === 'Scheduled' || i.status === 'Rescheduled').length,
          });

          setJobsData(jobsChartData);
          
          // Sort recent apps and set slice
          recentAppsList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          setRecentApplications(recentAppsList.slice(0, 4));

          setUpcomingInterviews(
            interviews
              .filter(i => i.status === 'Scheduled' || i.status === 'Rescheduled')
              .slice(0, 3)
          );
        }
      } catch (error) {
        console.error('Failed to load recruiter dashboard:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ec4899'];

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-650 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Company Portal</h1>
          <p className="text-sm text-slate-500 mt-1">Manage listings and candidate pipelines from a unified panel.</p>
        </div>
        
        <Link
          to="/recruiter/post-job"
          className="flex items-center space-x-1.5 self-start sm:self-center px-4 py-2.5 bg-indigo-650 hover:bg-indigo-600 rounded-xl text-sm font-semibold text-white shadow"
        >
          <PlusSquare className="h-4.5 w-4.5" />
          <span>Post a Job Listing</span>
        </Link>
      </div>

      {/* Metric counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Jobs</p>
            <p className="text-2xl font-bold text-slate-900">{stats.activeJobsCount}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Briefcase className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Applicants</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalApplicantsCount}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Interviews</p>
            <p className="text-2xl font-bold text-slate-900">{stats.interviewsScheduledCount}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calendar className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Row charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar chart applicants per job */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Applicants per Job Posting</h3>
          
          {jobsData.length === 0 ? (
            <p className="text-xs text-slate-400 py-16 text-center">Post active jobs to view metrics.</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={jobsData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="applicants" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Upcoming interviews list */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Interviews Today</h3>
            <Link to="/recruiter/interviews" className="text-xs font-semibold text-indigo-650 hover:underline">
              View all
            </Link>
          </div>

          {upcomingInterviews.length === 0 ? (
            <p className="text-xs text-slate-400 py-12 text-center">No interviews scheduled.</p>
          ) : (
            <div className="space-y-3.5">
              {upcomingInterviews.map((int) => (
                <div key={int._id} className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                  <h4 className="text-xs font-bold text-slate-900 truncate">{int.title}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">With {int.candidate?.name}</p>
                  <div className="flex space-x-4 mt-2 text-[10px] font-semibold text-indigo-600">
                    <span className="flex items-center space-x-1">
                      <Clock className="h-3 w-3 shrink-0 text-slate-400" />
                      <span>{new Date(int.date).toLocaleDateString()} {new Date(int.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Recent applicants details */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-805 mb-4">Recent Applicants Log</h3>
        
        {recentApplications.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No candidate submissions recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-105 text-slate-400 font-semibold uppercase tracking-wider bg-slate-50/50">
                  <th className="py-2.5 px-3">Candidate</th>
                  <th className="py-2.5 px-3">Applied Job</th>
                  <th className="py-2.5 px-3">Submission Date</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {recentApplications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-55/20 transition-colors">
                    <td className="py-3 px-3">
                      <p className="text-slate-900 font-bold">{app.candidate?.name}</p>
                      <p className="text-[10px] text-slate-400">{app.candidate?.email}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{app.jobTitle}</td>
                    <td className="py-3 px-3 text-slate-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        app.status === 'Offered' ? 'bg-emerald-50 text-emerald-700' :
                        app.status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                        app.status === 'Interviewing' ? 'bg-amber-50 text-amber-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {/* Navigate directly to Manage Jobs -> Applicants lists page */}
                      <Link
                        to={`/recruiter/manage-jobs`}
                        className="inline-flex items-center space-x-1 font-semibold text-indigo-650 hover:underline"
                      >
                        <span>Review Pipeline</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default RecruiterDashboard;
