import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Briefcase, ToggleLeft, ToggleRight, Trash2, Search, MapPin } from 'lucide-react';

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchAllJobs = async () => {
    try {
      // Fetch all public jobs
      const response = await api.get('/jobs');
      if (response.data.success) {
        setJobs(response.data.jobs);
      }
    } catch (error) {
      console.error('Failed to load jobs:', error.message);
      toast.error('Failed to load jobs list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllJobs();
  }, []);

  const handleToggleStatus = async (jobId, currentStatus) => {
    const newStatus = currentStatus === 'Open' ? 'Closed' : 'Open';
    try {
      const response = await api.put(`/jobs/${jobId}`, { status: newStatus });
      if (response.data.success) {
        toast.success(`Job status is now ${newStatus}`);
        setJobs(prev => prev.map(j => j._id === jobId ? { ...j, status: newStatus } : j));
      }
    } catch (error) {
      toast.error('Failed to toggle job status.');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to permanently delete this job listing?')) return;
    try {
      const response = await api.delete(`/jobs/${jobId}`);
      if (response.data.success) {
        toast.success('Job deleted successfully.');
        setJobs(prev => prev.filter(j => j._id !== jobId));
      }
    } catch (error) {
      toast.error('Failed to delete job.');
    }
  };

  const filteredJobs = jobs.filter((j) => 
    j.title.toLowerCase().includes(search.toLowerCase()) || 
    j.company?.companyName?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-650 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-slate-905">Job Directory Moderation</h1>
        <p className="text-sm text-slate-500 mt-1">Audit active listings, modify status flags, and delete spam posts.</p>
      </div>

      {/* Search controller */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm max-w-xs">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search job title or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-650"
          />
        </div>
      </div>

      {/* Jobs list table */}
      {filteredJobs.length === 0 ? (
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-12">
          <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No jobs active</h3>
          <p className="text-sm text-slate-500 mt-2">No listings registered on the platform match criteria.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-150 text-slate-400 font-semibold uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Opportunity details</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredJobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="text-sm font-bold text-slate-900">{job.title}</p>
                      <p className="text-[10px] text-slate-400">Created on {new Date(job.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 font-bold capitalize">{job.company?.companyName || 'Unknown Company'}</td>
                    <td className="py-3.5 px-4 text-slate-550 flex items-center space-x-1.5 mt-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>{job.location} ({job.workplace})</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleStatus(job._id, job.status)}
                        className="flex items-center space-x-1"
                      >
                        {job.status === 'Open' ? (
                          <>
                            <ToggleRight className="h-5 w-5 text-indigo-600" />
                            <span className="text-indigo-650 font-bold">Open</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="h-5 w-5 text-slate-350" />
                            <span className="text-slate-400">Closed</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteJob(job._id)}
                        className="p-1.5 border border-slate-200 hover:border-rose-350 rounded-lg text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminJobs;
