import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { BarChart2, TrendingUp, Percent, ArrowUpRight } from 'lucide-react';

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get('/users/admin/analytics');
        if (response.data.success) {
          setData(response.data.analytics);
        }
      } catch (error) {
        console.error('Failed to load analytics details:', error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ec4899', '#3b82f6'];

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-650 border-t-transparent"></div>
      </div>
    );
  }

  // Format applications by status data for Bar chart
  const statusData = data?.applicationsByStatus?.map((item) => ({
    name: item._id,
    Count: item.count,
  })) || [];

  // Format jobs by workplace setting data for Pie chart
  const workplaceData = data?.jobsByWorkplace?.map((item) => ({
    name: item._id,
    value: item.count,
  })) || [];

  // Conversion rate (mock logic based on placements / applications)
  const offersCount = data?.applicationsByStatus?.find(a => a._id === 'Offered')?.count || 0;
  const conversionRate = data?.totalApplications > 0 ? ((offersCount / data.totalApplications) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center space-x-2">
          <BarChart2 className="h-6 w-6 text-indigo-600" />
          <span>Platform Analytics</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">Audit conversion ratios, job distributions, and pipeline counts.</p>
      </div>

      {/* Analytics Summary Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Conversion Ratio</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{conversionRate}%</span>
            <span className="text-xs font-bold text-emerald-600 flex items-center">
              <TrendingUp className="h-3 w-3 shrink-0 mr-0.5" />
              <span>+2.4%</span>
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold">Offer release / applications ratio</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Job Placements</p>
          <span className="text-2xl font-bold text-slate-900">{offersCount} offers</span>
          <p className="text-[10px] text-slate-400 font-semibold">Total accepted offers by candidates</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Application Load</p>
          <span className="text-2xl font-bold text-slate-900">{(data?.totalApplications / (data?.totalJobs || 1)).toFixed(1)} / Job</span>
          <p className="text-[10px] text-slate-400 font-semibold">Average applicant volume per posting</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Application Stage Breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Application Lifecycle stages</h3>
          {statusData.length === 0 ? (
            <p className="text-xs text-slate-400 py-16 text-center">No application records registered.</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="Count" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Workplace distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Workplace Settings split</h3>
          {workplaceData.length === 0 ? (
            <p className="text-xs text-slate-400 py-16 text-center">No jobs listed on the platform.</p>
          ) : (
            <div className="h-64 w-full flex flex-col justify-between items-center">
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={workplaceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {workplaceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              
              <div className="flex gap-4 text-xs font-semibold text-slate-500">
                {workplaceData.map((d, index) => (
                  <div key={d.name} className="flex items-center space-x-1">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></span>
                    <span>{d.name}: {d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default AdminAnalytics;
