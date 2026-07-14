import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Briefcase, Calendar, MessageSquare, ChevronDown, ChevronUp, Clock, HelpCircle } from 'lucide-react';

const CandidateApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedApp, setExpandedApp] = useState(null);

  const fetchApplications = async () => {
    try {
      const response = await api.get('/applications/candidate/all');
      if (response.data.success) {
        setApplications(response.data.applications);
      }
    } catch (error) {
      console.error('Error fetching applications:', error.message);
      toast.error('Failed to load application logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const toggleExpand = (appId) => {
    if (expandedApp === appId) {
      setExpandedApp(null);
    } else {
      setExpandedApp(appId);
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
        <h1 className="text-2xl font-extrabold text-slate-900">My Applications</h1>
        <p className="text-sm text-slate-500 mt-1">Track the progression and feedback of your submitted applications.</p>
      </div>

      {applications.length === 0 ? (
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-12">
          <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No applications found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2">
            You haven't submitted any job applications yet. Go search jobs to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const isExpanded = expandedApp === app._id;
            const jobTitle = app.job?.title || 'Inactive Posting';
            const companyName = app.job?.company?.companyName || 'Unknown Company';
            
            return (
              <div
                key={app._id}
                className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
              >
                {/* Main Card Header Info */}
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900">{jobTitle}</h3>
                    <p className="text-sm font-semibold text-slate-550">{companyName}</p>
                    <div className="flex items-center space-x-2 text-xs text-slate-400 pt-1">
                      <span className="flex items-center space-x-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Applied on {new Date(app.createdAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {/* Status Badge */}
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                      app.status === 'Offered' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10' :
                      app.status === 'Rejected' ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/10' :
                      app.status === 'Interviewing' ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/10' :
                      app.status === 'Shortlisted' ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-650/10' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {app.status}
                    </span>

                    {/* Expand toggle */}
                    <button
                      onClick={() => toggleExpand(app._id)}
                      className="p-1 rounded-full hover:bg-slate-100 text-slate-455"
                    >
                      {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details / Lifecycle Timeline */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-slate-100 bg-slate-50/50 space-y-6">
                    
                    {/* Recruiter feedback notes */}
                    {app.feedback && (
                      <div className="bg-indigo-50/30 border border-indigo-100 p-4 rounded-xl flex items-start space-x-2.5">
                        <MessageSquare className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-indigo-900">Recruiter Feedback</p>
                          <p className="text-xs text-indigo-950 mt-1 leading-relaxed">{app.feedback}</p>
                        </div>
                      </div>
                    )}

                    {/* Timeline History */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Application History Logs</h4>
                      <div className="relative border-l border-slate-200 pl-4 ml-2 space-y-4">
                        {app.history?.map((step, idx) => (
                          <div key={idx} className="relative">
                            <span className={`absolute -left-[21px] top-1.5 h-2 w-2 rounded-full ${
                              idx === app.history.length - 1 ? 'bg-indigo-650 ring-4 ring-indigo-50' : 'bg-slate-350'
                            }`}></span>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs font-bold text-slate-800">{step.status}</span>
                                <span className="text-[10px] text-slate-400">{new Date(step.updatedAt).toLocaleString()}</span>
                              </div>
                              {step.notes && (
                                <p className="text-xs text-slate-500 mt-0.5">{step.notes}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default CandidateApplications;
