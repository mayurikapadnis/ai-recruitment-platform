import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { ShieldCheck, Users, Briefcase, FileSearch, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalCandidates: 0,
    totalRecruiters: 0,
    totalJobs: 0,
    totalApplications: 0,
  });
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const response = await api.get('/users/admin/analytics');
        const usersRes = await api.get('/users/admin/users');
        
        if (response.data.success && usersRes.data.success) {
          setStats({
            totalCandidates: response.data.analytics.totalCandidates,
            totalRecruiters: response.data.analytics.totalRecruiters,
            totalJobs: response.data.analytics.totalJobs,
            totalApplications: response.data.analytics.totalApplications,
          });

          // Fetch last 4 registered users
          setUsersList(usersRes.data.users.slice(0, 4));
        }
      } catch (error) {
        console.error('Failed to load admin stats:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const signupGrowthData = [
    { name: 'Jan', candidates: 40, recruiters: 12 },
    { name: 'Feb', candidates: 90, recruiters: 25 },
    { name: 'Mar', candidates: 180, recruiters: 40 },
    { name: 'Apr', candidates: 250, recruiters: 80 },
    { name: 'May', candidates: 380, recruiters: 130 },
    { name: 'Jun', candidates: stats.totalCandidates || 450, recruiters: stats.totalRecruiters || 160 },
  ];

  const distributionData = [
    { name: 'Candidates', value: stats.totalCandidates || 1 },
    { name: 'Employers', value: stats.totalRecruiters || 1 },
  ];

  const COLORS = ['#6366f1', '#10b981'];

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-650 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center space-x-2">
          <ShieldCheck className="h-6 w-6 text-indigo-600" />
          <span>System Administrator Control Board</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">Monitor user registrations, moderations, job listings, and platform metrics.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Candidates */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Candidates</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalCandidates}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Recruiters */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Employers</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalRecruiters}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Jobs */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Job Posts</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalJobs}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-sky-50 text-sky-605 flex items-center justify-center">
            <Briefcase className="h-5 w-5" />
          </div>
        </div>

        {/* Applications */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Applications</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalApplications}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <FileSearch className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Recharts Signups Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Growth line area chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Registration Growth</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={signupGrowthData}>
                <defs>
                  <linearGradient id="colorCand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Legend fontSize={10} wrapperStyle={{ paddingTop: 10 }} />
                <Area type="monotone" name="Candidates" dataKey="candidates" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorCand)" />
                <Area type="monotone" name="Employers" dataKey="recruiters" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRec)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User distribution pie chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-850 mb-4">User Distribution</h3>
          <div className="h-64 w-full flex flex-col justify-between items-center">
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="flex gap-4 text-xs font-semibold text-slate-500">
              {distributionData.map((d, index) => (
                <div key={d.name} className="flex items-center space-x-1.5">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></span>
                  <span>{d.name}: {d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Recent User list */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-slate-800">Recent User Registrations</h3>
          <Link to="/admin/users" className="text-xs font-semibold text-indigo-650 hover:underline">
            Manage Users
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {usersList.map((userObj) => (
            <div key={userObj._id} className="py-3 flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-slate-900">{userObj.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">{userObj.email}</p>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  userObj.role === 'Candidate' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'
                }`}>
                  {userObj.role}
                </span>
                <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  userObj.status === 'Active' ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-700'
                }`}>
                  {userObj.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
