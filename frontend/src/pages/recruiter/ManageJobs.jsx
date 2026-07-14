import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  Briefcase, Users, Eye, Edit2, Calendar, FileText, ToggleLeft, ToggleRight, X, Video, MapPin, Trash2
} from 'lucide-react';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selected Job for Applicants view
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [appLoading, setAppLoading] = useState(false);

  // Interview Schedule Modal State
  const [schedulingApp, setSchedulingApp] = useState(null);
  const [intTitle, setIntTitle] = useState('Technical Interview Stream');
  const [intDate, setIntDate] = useState('');
  const [intType, setIntType] = useState('Virtual');
  const [intLink, setIntLink] = useState('https://meet.google.com/abc-defg-hij');
  const [intLoc, setIntLoc] = useState('');
  const [intNotes, setIntNotes] = useState('');
  const [submittingInt, setSubmittingInt] = useState(false);

  const fetchJobs = async () => {
    try {
      const response = await api.get('/jobs/recruiter/all');
      if (response.data.success) {
        // Fetch applicant count per job
        const updatedJobs = await Promise.all(
          response.data.jobs.map(async (job) => {
            const appsRes = await api.get(`/applications/job/${job._id}`);
            return {
              ...job,
              applicantCount: appsRes.data.count || 0,
            };
          })
        );
        setJobs(updatedJobs);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error.message);
      toast.error('Failed to load job listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleToggleStatus = async (jobId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'Open' ? 'Closed' : 'Open';
      const response = await api.put(`/jobs/${jobId}`, { status: newStatus });
      if (response.data.success) {
        toast.success(`Job status updated to ${newStatus}`);
        setJobs(prev => prev.map(j => j._id === jobId ? { ...j, status: newStatus } : j));
        if (selectedJob && selectedJob._id === jobId) {
          setSelectedJob(prev => ({ ...prev, status: newStatus }));
        }
      }
    } catch (error) {
      toast.error('Failed to update job status.');
    }
  };

  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    setAppLoading(true);
    try {
      const response = await api.get(`/applications/job/${job._id}`);
      if (response.data.success) {
        setApplicants(response.data.applicants);
      }
    } catch (error) {
      toast.error('Failed to load candidate list.');
    } finally {
      setAppLoading(false);
    }
  };

  const handleUpdateAppStatus = async (appId, newStatus) => {
    try {
      const response = await api.put(`/applications/${appId}/status`, { status: newStatus });
      if (response.data.success) {
        toast.success(`Candidate status updated to ${newStatus}`);
        setApplicants(prev => prev.map(app => app._id === appId ? { ...app, status: newStatus } : app));
      }
    } catch (error) {
      toast.error('Failed to update applicant status.');
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!schedulingApp) return;

    setSubmittingInt(true);
    try {
      const payload = {
        applicationId: schedulingApp._id,
        title: intTitle,
        date: new Date(intDate).toISOString(),
        type: intType,
        meetingLink: intType === 'Virtual' ? intLink : undefined,
        location: intType === 'In-Person' ? intLoc : undefined,
        notes: intNotes,
      };

      const response = await api.post('/interviews', payload);
      if (response.data.success) {
        toast.success('Interview scheduled successfully!');
        
        // Update local applicant status since scheduling auto-sets status to Interviewing
        setApplicants(prev => prev.map(a => a._id === schedulingApp._id ? { ...a, status: 'Interviewing' } : a));
        setSchedulingApp(null);
        // Reset states
        setIntTitle('Technical Interview Stream');
        setIntDate('');
        setIntNotes('');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to schedule interview.');
    } finally {
      setSubmittingInt(false);
    }
  };

  const getResumeUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('/uploads')) {
      return `${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000'}${url}`;
    }
    return url;
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-650 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manage Job Postings</h1>
        <p className="text-sm text-slate-500 mt-1">Review active job listings, close roles, and moderate applicant pipelines.</p>
      </div>

      {/* Jobs list grid */}
      {jobs.length === 0 ? (
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-12">
          <Briefcase className="h-12 w-12 text-slate-350 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No active job listings</h3>
          <p className="text-sm text-slate-500 mt-2">Publish a job listing to start receiving candidate profiles.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-150 text-slate-400 font-semibold uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Opportunity</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Applicants</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {jobs.map((job) => (
                  <tr key={job._id} className={`hover:bg-slate-50/50 transition-colors ${selectedJob?._id === job._id ? 'bg-indigo-50/10' : ''}`}>
                    <td className="py-3.5 px-4">
                      <p className="text-sm font-bold text-slate-900">{job.title}</p>
                      <p className="text-[10px] text-slate-400">Posted on {new Date(job.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="py-3.5 px-4">{job.type}</td>
                    <td className="py-3.5 px-4">{job.location} ({job.workplace})</td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                        {job.applicantCount} applicants
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleStatus(job._id, job.status)}
                        className={`flex items-center space-x-1 hover:opacity-80 transition-opacity`}
                      >
                        {job.status === 'Open' ? (
                          <>
                            <ToggleRight className="h-5 w-5 text-indigo-600" />
                            <span className="text-indigo-600 font-bold">Active</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="h-5 w-5 text-slate-350" />
                            <span className="text-slate-400">Closed</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleViewApplicants(job)}
                        className="inline-flex items-center space-x-1 bg-slate-900 hover:bg-indigo-650 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Applicants</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- Applicants pipeline overlay panel --- */}
      {selectedJob && (
        <div className="border border-slate-200 bg-white rounded-2xl p-6 shadow-sm space-y-6 animate-fade-in">
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">Pipeline Review</span>
              <h2 className="text-lg font-extrabold text-slate-900 mt-2">Applicants for: {selectedJob.title}</h2>
            </div>
            <button
              onClick={() => setSelectedJob(null)}
              className="text-slate-400 hover:text-slate-700 p-1 bg-slate-50 hover:bg-slate-100 rounded-full"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {appLoading ? (
            <div className="flex justify-center py-10">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-650 border-t-transparent"></div>
            </div>
          ) : applicants.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No candidates have applied for this listing yet.</p>
          ) : (
            <div className="space-y-4">
              {applicants.map((app) => (
                <div
                  key={app._id}
                  className="border border-slate-150 rounded-xl p-5 hover:border-slate-300 transition-colors flex flex-col md:flex-row justify-between gap-6 bg-slate-50/30"
                >
                  {/* Candidate Profile info */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center space-x-2.5">
                      <h4 className="text-sm font-bold text-slate-900">{app.candidate?.name}</h4>
                      <span className="text-[10px] text-slate-400 font-semibold">{app.candidate?.email}</span>
                    </div>
                    {app.candidateProfile?.title && (
                      <p className="text-xs font-semibold text-indigo-600">{app.candidateProfile.title}</p>
                    )}
                    {app.candidateProfile?.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {app.candidateProfile.skills.map((s) => (
                          <span key={s} className="bg-slate-100 text-slate-500 rounded px-1.5 py-0.5 text-[9px] font-bold">{s}</span>
                        ))}
                      </div>
                    )}
                    {app.coverLetter && (
                      <div className="bg-white border border-slate-100 rounded-lg p-2 text-[10px] text-slate-550 italic max-w-lg mt-2">
                        "{app.coverLetter}"
                      </div>
                    )}
                  </div>

                  {/* Actions column */}
                  <div className="flex flex-col sm:flex-row md:flex-col justify-end items-start md:items-end gap-3 shrink-0">
                    
                    {/* Status indicator row */}
                    <div className="flex items-center space-x-2.5">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Status</span>
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        app.status === 'Offered' ? 'bg-emerald-50 text-emerald-700' :
                        app.status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                        app.status === 'Interviewing' ? 'bg-amber-50 text-amber-700' :
                        'bg-indigo-50 text-indigo-700'
                      }`}>
                        {app.status}
                      </span>
                    </div>

                    {/* Resume download */}
                    <a
                      href={getResumeUrl(app.resume)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <FileText className="h-3.5 w-3.5 text-slate-400" />
                      <span>Resume/CV</span>
                    </a>

                    {/* Stage transition controls */}
                    <div className="flex gap-1.5">
                      {app.status === 'Applied' && (
                        <button
                          onClick={() => handleUpdateAppStatus(app._id, 'Shortlisted')}
                          className="bg-indigo-50 text-indigo-650 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors"
                        >
                          Shortlist
                        </button>
                      )}
                      
                      {['Applied', 'Shortlisted', 'Interviewing'].includes(app.status) && (
                        <button
                          onClick={() => setSchedulingApp(app)}
                          className="bg-amber-50 text-amber-705 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1"
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Schedule</span>
                        </button>
                      )}

                      {app.status !== 'Offered' && app.status !== 'Rejected' && (
                        <>
                          <button
                            onClick={() => handleUpdateAppStatus(app._id, 'Offered')}
                            className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors"
                          >
                            Release Offer
                          </button>
                          <button
                            onClick={() => handleUpdateAppStatus(app._id, 'Rejected')}
                            className="bg-rose-50 text-rose-700 hover:bg-rose-105 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* --- Schedule Interview Modal Overlay --- */}
      {schedulingApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-105">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm font-extrabold text-slate-800">Schedule Interview</h3>
              <button
                onClick={() => setSchedulingApp(null)}
                className="text-slate-400 hover:text-slate-700 p-1 hover:bg-slate-100 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Session Title</label>
                <input
                  type="text"
                  required
                  value={intTitle}
                  onChange={(e) => setIntTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-205 px-3 py-2 text-xs focus:outline-none focus:border-indigo-650"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={intDate}
                  onChange={(e) => setIntDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-205 px-3 py-2 text-xs focus:outline-none focus:border-indigo-650"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Interview Type</label>
                <select
                  value={intType}
                  onChange={(e) => setIntType(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-205 rounded-lg text-xs focus:outline-none"
                >
                  <option value="Virtual">Virtual Meeting</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Phone">Phone Call</option>
                </select>
              </div>

              {intType === 'Virtual' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
                    <Video className="h-3.5 w-3.5 text-slate-400" />
                    <span>Meeting URL Link</span>
                  </label>
                  <input
                    type="url"
                    required
                    value={intLink}
                    onChange={(e) => setIntLink(e.target.value)}
                    className="w-full rounded-lg border border-slate-205 px-3 py-2 text-xs focus:outline-none focus:border-indigo-650"
                  />
                </div>
              ) : intType === 'In-Person' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>Office / Location Address</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={intLoc}
                    onChange={(e) => setIntLoc(e.target.value)}
                    className="w-full rounded-lg border border-slate-205 px-3 py-2 text-xs focus:outline-none focus:border-indigo-650"
                  />
                </div>
              ) : null}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Notes / Instructions</label>
                <textarea
                  rows={3}
                  value={intNotes}
                  onChange={(e) => setIntNotes(e.target.value)}
                  placeholder="e.g. Please bring a copy of your CV and portfolio..."
                  className="w-full rounded-lg border border-slate-205 p-2 text-xs focus:outline-none focus:border-indigo-650"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSchedulingApp(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingInt}
                  className="rounded-lg bg-indigo-650 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:bg-slate-400"
                >
                  {submittingInt ? 'Scheduling...' : 'Confirm Schedule'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ManageJobs;
