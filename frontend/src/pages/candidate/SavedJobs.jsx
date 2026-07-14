import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Bookmark, MapPin, Building, Trash2, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedJobs = async () => {
    try {
      const response = await api.get('/jobs/saved/all');
      if (response.data.success) {
        setSavedJobs(response.data.jobs);
      }
    } catch (error) {
      console.error('Error fetching saved jobs:', error.message);
      toast.error('Failed to load saved jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const handleRemove = async (jobId) => {
    try {
      const response = await api.post(`/jobs/${jobId}/unsave`);
      if (response.data.success) {
        toast.success('Removed job from bookmarks.');
        setSavedJobs(prev => prev.filter(j => j._id !== jobId));
      }
    } catch (error) {
      toast.error('Failed to remove job bookmark.');
    }
  };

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
        <h1 className="text-2xl font-extrabold text-slate-900">Saved Jobs</h1>
        <p className="text-sm text-slate-500 mt-1">Review opportunities you bookmarked for later application.</p>
      </div>

      {savedJobs.length === 0 ? (
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-12">
          <Bookmark className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No saved jobs</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2">
            You haven't bookmarked any opportunities. Browse job postings to add them to this catalog.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedJobs.map((job) => {
            const companyName = job.company?.companyName || 'Unknown Company';
            
            return (
              <div
                key={job._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all flex justify-between items-start gap-4"
              >
                <div className="space-y-3 overflow-hidden">
                  <div className="flex items-center space-x-2.5">
                    <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 text-slate-550">
                      <Building className="h-4.5 w-4.5" />
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-semibold text-slate-400 capitalize truncate">{companyName}</h4>
                      <h3 className="text-sm font-bold text-slate-900 truncate">{job.title}</h3>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{job.location} ({job.workplace})</span>
                  </div>

                  <div className="flex gap-2">
                    <span className="inline-flex rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                      {job.type}
                    </span>
                    <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {job.experienceLevel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col space-y-2 shrink-0 items-end">
                  <button
                    onClick={() => handleRemove(job._id)}
                    className="p-1.5 rounded-lg border border-slate-200 text-rose-500 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  
                  {/* Redirect directly to Jobs catalog search for detail overlay */}
                  <Link
                    to="/jobs"
                    className="flex items-center space-x-1 px-3 py-1.5 bg-indigo-650 hover:bg-indigo-600 rounded-lg text-xs font-semibold text-white shadow-sm"
                  >
                    <span>Apply</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default SavedJobs;
