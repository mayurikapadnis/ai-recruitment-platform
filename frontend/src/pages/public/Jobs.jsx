import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { 
  Search, MapPin, Briefcase, DollarSign, X, Check, FileUp, Building, 
  Users, Clock, Bookmark, ChevronRight, Share2, HelpCircle 
} from 'lucide-react';

const Jobs = () => {
  const { isAuthenticated, isCandidate, profile } = useAuth();
  
  // Job List States
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [workplace, setWorkplace] = useState('');
  const [type, setType] = useState('');
  
  // Active Selected Job (Split Screen)
  const [selectedJob, setSelectedJob] = useState(null);
  
  // Inline Apply States
  const [isApplying, setIsApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [useProfileResume, setUseProfileResume] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Mobile modal state (for mobile responsiveness)
  const [mobileModalOpen, setMobileModalOpen] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (workplace) params.workplace = workplace;
      if (type) params.type = type;

      const response = await api.get('/jobs', { params });
      if (response.data.success) {
        const fetchedJobs = response.data.jobs;
        setJobs(fetchedJobs);
        
        // Auto-select the first job on desktop if any jobs are found
        if (fetchedJobs.length > 0 && !selectedJob) {
          setSelectedJob(fetchedJobs[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching jobs:', error.message);
      toast.error('Failed to retrieve job listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [workplace, type]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;
    
    setSubmitLoading(true);
    const formData = new FormData();
    formData.append('coverLetter', coverLetter);

    if (!useProfileResume) {
      if (!resumeFile) {
        toast.error('Please upload a resume file.');
        setSubmitLoading(false);
        return;
      }
      formData.append('resume', resumeFile);
    }

    try {
      const response = await api.post(`/applications/apply/${selectedJob._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        toast.success('Application submitted successfully!');
        setIsApplying(false);
        setMobileModalOpen(false);
        setCoverLetter('');
        setResumeFile(null);
        
        // Refresh job counts
        fetchJobs();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const toggleSaveJob = async (jobId, isSaved) => {
    if (!isAuthenticated || !isCandidate) {
      toast.error('Please log in as a candidate to save jobs.');
      return;
    }
    
    try {
      const endpoint = isSaved ? `/jobs/${jobId}/unsave` : `/jobs/${jobId}/save`;
      const response = await api.post(endpoint);
      if (response.data.success) {
        toast.success(isSaved ? 'Job removed from saved list' : 'Job bookmarked successfully');
        // Simple update local saved status
        fetchJobs();
      }
    } catch (error) {
      toast.error('Failed to update saved job status.');
    }
  };

  // Helper: format days remaining (Unstop style countdown)
  const getDaysRemaining = (createdAt) => {
    const createdDate = new Date(createdAt);
    const deadlineDate = new Date(createdDate.getTime() + 15 * 24 * 60 * 60 * 1000); // 15 days deadline
    const diffTime = deadlineDate - new Date();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) return 'Closed';
    if (diffDays === 1) return 'Closing today';
    return `${diffDays} days left`;
  };

  // Helper: get mock candidate registrations
  const getMockRegistrations = (jobId) => {
    // Generate a stable number of registrants based on the job ID string
    let sum = 0;
    for (let i = 0; i < jobId.length; i++) {
      sum += jobId.charCodeAt(i);
    }
    return (sum % 250) + 12;
  };

  const getLogoUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('/uploads')) {
      return `${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000'}${url}`;
    }
    return url;
  };

  return (
    <div className="bg-slate-50 min-h-screen py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Search and Filters Header */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-sm mb-6">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Search Input */}
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search jobs by title, company, skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-indigo-650 focus:outline-none transition-all shadow-sm"
              />
            </div>

            {/* Workplace filter */}
            <div>
              <select
                value={workplace}
                onChange={(e) => setWorkplace(e.target.value)}
                className="w-full px-3 py-3 rounded-xl border border-slate-200 text-sm focus:border-indigo-655 focus:outline-none bg-white transition-all shadow-sm font-semibold text-slate-700"
              >
                <option value="">Workplace setting</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            {/* Type filter */}
            <div className="flex space-x-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="flex-grow px-3 py-3 rounded-xl border border-slate-200 text-sm focus:border-indigo-655 focus:outline-none bg-white transition-all shadow-sm font-semibold text-slate-700"
              >
                <option value="">Job Type</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
              
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-3 text-sm font-bold shadow-md shadow-indigo-600/10 transition-colors"
              >
                Find
              </button>
            </div>

          </form>
        </div>

        {/* Desktop Split Screen Layout */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
            <p className="text-slate-500 font-semibold mt-3 animate-pulse">Scanning opportunities...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center bg-white border border-slate-205 rounded-2xl p-16">
            <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800">No matching jobs found</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2">
              Try modifying your filters, setting choices, or searching with simplified keywords.
            </p>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            
            {/* LEFT COLUMN: Scrollable JobList */}
            <div className="w-full lg:w-5/12 space-y-4 max-h-[calc(100vh-12rem)] overflow-y-auto pr-1">
              {jobs.map((job) => {
                const companyName = job.company?.companyName || 'Unknown Company';
                const isSelected = selectedJob?._id === job._id;
                const isSaved = profile?.savedJobs?.some((saved) => saved._id === job._id || saved === job._id);
                const regCount = getMockRegistrations(job._id);
                const daysLeft = getDaysRemaining(job.createdAt);

                return (
                  <div
                    key={job._id}
                    onClick={() => {
                      setSelectedJob(job);
                      setIsApplying(false);
                      setMobileModalOpen(true);
                    }}
                    className={`rounded-2xl border bg-white p-5 cursor-pointer transition-all shadow-sm flex flex-col justify-between relative group ${
                      isSelected 
                        ? 'border-indigo-600 ring-2 ring-indigo-600/10' 
                        : 'border-slate-200 hover:border-slate-350 hover:shadow-md'
                    }`}
                  >
                    <div>
                      {/* Job Header */}
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 text-slate-400">
                            {job.company?.companyLogo ? (
                              <img src={getLogoUrl(job.company.companyLogo)} alt={companyName} className="h-full w-full object-cover rounded-xl" />
                            ) : (
                              <Building className="h-5 w-5" />
                            )}
                          </div>
                          <div className="overflow-hidden">
                            <h4 className="text-[10px] font-bold text-indigo-650 uppercase tracking-wide truncate">{companyName}</h4>
                            <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-650 transition-colors line-clamp-1">{job.title}</h3>
                          </div>
                        </div>

                        {/* Bookmark/Save button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaveJob(job._id, isSaved);
                          }}
                          className={`p-1.5 rounded-full hover:bg-slate-100 ${isSaved ? 'text-indigo-650' : 'text-slate-400'}`}
                        >
                          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-indigo-600 stroke-indigo-600' : ''}`} />
                        </button>
                      </div>

                      {/* Location & Tags */}
                      <div className="space-y-1.5 mb-3.5">
                        <p className="text-xs text-slate-500 font-semibold flex items-center space-x-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{job.location} ({job.workplace})</span>
                        </p>
                        <p className="text-xs text-slate-500 font-semibold flex items-center space-x-1.5">
                          <DollarSign className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{job.salaryRange?.min?.toLocaleString()} - {job.salaryRange?.max?.toLocaleString()} {job.salaryRange?.currency || 'USD'} / yr</span>
                        </p>
                      </div>
                    </div>

                    {/* Unstop & LinkedIn Style Metrics footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2 text-[10px] font-bold">
                      <div className="flex items-center space-x-1.5 text-slate-455">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span>{regCount} applicants</span>
                      </div>
                      
                      <div className={`flex items-center space-x-1.5 px-2 py-0.5 rounded-md ${
                        daysLeft.includes('today') || daysLeft.includes('1') 
                          ? 'bg-rose-50 text-rose-600' 
                          : 'bg-amber-50 text-amber-705'
                      }`}>
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{daysLeft}</span>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* RIGHT COLUMN: Sticky Detailed View (Desktop Only) */}
            <div className="hidden lg:block lg:w-7/12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sticky top-24 max-h-[calc(100vh-12rem)] overflow-y-auto">
              {selectedJob ? (
                <div className="space-y-6">
                  
                  {/* Detailed View Header */}
                  {!isApplying ? (
                    <>
                      <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                        <div className="flex space-x-4">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-50 border border-slate-150 text-slate-455">
                            {selectedJob.company?.companyLogo ? (
                              <img src={getLogoUrl(selectedJob.company.companyLogo)} alt={selectedJob.company?.companyName} className="h-full w-full object-cover rounded-2xl" />
                            ) : (
                              <Building className="h-7 w-7" />
                            )}
                          </div>
                          <div>
                            <h2 className="text-lg font-extrabold text-slate-900 leading-tight">{selectedJob.title}</h2>
                            <div className="flex items-center space-x-2 mt-1.5">
                              <span className="text-xs font-bold text-indigo-650 hover:underline">{selectedJob.company?.companyName}</span>
                              <span className="text-slate-300">•</span>
                              <span className="text-xs text-slate-500 font-semibold">{selectedJob.location}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggleSaveJob(selectedJob._id, profile?.savedJobs?.some((saved) => saved._id === selectedJob._id || saved === selectedJob._id))}
                            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
                          >
                            <Bookmark className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => toast.success('Link copied to clipboard')}
                            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
                          >
                            <Share2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Info grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50/70 p-4 rounded-2xl text-xs font-semibold text-slate-500">
                        <div>
                          <p className="text-slate-400">Salary</p>
                          <p className="text-slate-900 mt-1 font-bold">
                            {selectedJob.salaryRange?.min?.toLocaleString()} - {selectedJob.salaryRange?.max?.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Experience</p>
                          <p className="text-slate-900 mt-1 font-bold">{selectedJob.experienceLevel}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Workplace</p>
                          <p className="text-slate-900 mt-1 font-bold">{selectedJob.workplace}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Job Type</p>
                          <p className="text-slate-900 mt-1 font-bold">{selectedJob.type}</p>
                        </div>
                      </div>

                      {/* Action Apply button */}
                      <div className="pt-2">
                        {isAuthenticated ? (
                          isCandidate ? (
                            <button
                              onClick={() => setIsApplying(true)}
                              className="w-full sm:w-auto rounded-xl bg-indigo-600 hover:bg-indigo-700 px-8 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/15 transition-all text-center"
                            >
                              Apply Directly
                            </button>
                          ) : (
                            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-705 font-bold">
                              Note: Admin and Recruiter portals are restricted from applying to developer vacancies.
                            </div>
                          )
                        ) : (
                          <Link
                            to="/login"
                            className="inline-block w-full sm:w-auto rounded-xl bg-indigo-600 hover:bg-indigo-700 px-8 py-3 text-sm font-bold text-white text-center shadow"
                          >
                            Sign In to Apply
                          </Link>
                        )}
                      </div>

                      {/* Description */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-bold text-slate-800">Opportunity Overview</h4>
                        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{selectedJob.description}</p>
                      </div>

                      {/* Skills */}
                      {selectedJob.skillsRequired?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-bold text-slate-800">Skills Needed</h4>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedJob.skillsRequired.map((skill) => (
                              <span key={skill} className="rounded bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-750">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Requirements */}
                      {selectedJob.requirements?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-bold text-slate-800">Key Requirements</h4>
                          <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 leading-relaxed">
                            {selectedJob.requirements.map((req, idx) => (
                              <li key={idx}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Responsibilities */}
                      {selectedJob.responsibilities?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-bold text-slate-800">Responsibilities</h4>
                          <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 leading-relaxed">
                            {selectedJob.responsibilities.map((resp, idx) => (
                              <li key={idx}>{resp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    /* Inline Apply Form (LinkedIn Style) */
                    <form onSubmit={handleApplySubmit} className="space-y-5 animate-fade-in">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">Application for: {selectedJob.title}</h3>
                          <p className="text-[10px] text-slate-400 mt-0.5">Apply directly to {selectedJob.company?.companyName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsApplying(false)}
                          className="p-1 rounded-full text-slate-400 hover:bg-slate-100"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      {/* Resume Selector */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700">Attach Resume</label>
                        <div className="grid grid-cols-2 gap-3">
                          
                          {/* Use profile resume */}
                          <div
                            onClick={() => profile?.resume ? setUseProfileResume(true) : toast.error('Please upload a resume to your profile first.')}
                            className={`border rounded-xl p-3 cursor-pointer text-center flex flex-col justify-center items-center gap-1.5 transition-all ${
                              useProfileResume 
                                ? 'border-indigo-600 bg-indigo-50/20 text-indigo-650' 
                                : 'border-slate-205 text-slate-455 hover:border-slate-350'
                            } ${!profile?.resume ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <Check className={`h-4 w-4 ${useProfileResume && profile?.resume ? 'text-indigo-650' : 'text-slate-300'}`} />
                            <span className="text-xs font-semibold">Use Profile Resume</span>
                            {profile?.resume && (
                              <span className="text-[9px] text-slate-400 truncate max-w-full font-medium">
                                {profile.resumeOriginalName || 'Resume.pdf'}
                              </span>
                            )}
                          </div>

                          {/* Upload custom CV */}
                          <div
                            onClick={() => setUseProfileResume(false)}
                            className={`border rounded-xl p-3 cursor-pointer text-center flex flex-col justify-center items-center gap-1.5 transition-all ${
                              !useProfileResume 
                                ? 'border-indigo-600 bg-indigo-50/20 text-indigo-655' 
                                : 'border-slate-205 text-slate-455 hover:border-slate-350'
                            }`}
                          >
                            <FileUp className={`h-4 w-4 ${!useProfileResume ? 'text-indigo-650' : 'text-slate-300'}`} />
                            <span className="text-xs font-semibold">Upload Custom CV</span>
                            {!useProfileResume && resumeFile && (
                              <span className="text-[9px] text-indigo-650 font-bold truncate max-w-full">
                                {resumeFile.name}
                              </span>
                            )}
                          </div>
                        </div>

                        {!useProfileResume && (
                          <div className="mt-2">
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx"
                              id="desktop-file-upload"
                              required
                              onChange={(e) => setResumeFile(e.target.files[0])}
                              className="hidden"
                            />
                            <label
                              htmlFor="desktop-file-upload"
                              className="flex items-center justify-center space-x-1.5 w-full rounded-lg border border-dashed border-slate-305 py-2.5 text-xs cursor-pointer hover:border-indigo-500 hover:bg-slate-50"
                            >
                              <FileUp className="h-3.5 w-3.5 text-slate-400" />
                              <span className="font-semibold text-slate-655">Choose file (PDF/Doc)</span>
                            </label>
                          </div>
                        )}
                      </div>

                      {/* Cover Letter */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Cover Letter (Optional)</label>
                        <textarea
                          rows={4}
                          value={coverLetter}
                          onChange={(e) => setCoverLetter(e.target.value)}
                          placeholder="Introduce yourself to SkyNet's recruitment team..."
                          className="w-full rounded-lg border border-slate-205 p-3 text-xs focus:outline-none focus:border-indigo-650"
                        ></textarea>
                      </div>

                      {/* Submit inline footer */}
                      <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => setIsApplying(false)}
                          className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={submitLoading}
                          className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-bold text-white shadow disabled:bg-slate-400"
                        >
                          {submitLoading ? 'Submitting...' : 'Submit Application'}
                        </button>
                      </div>

                    </form>
                  )}

                </div>
              ) : (
                <div className="h-full flex flex-col justify-center items-center py-20 text-center text-slate-400 space-y-3">
                  <Briefcase className="h-10 w-10 text-slate-300" />
                  <p className="text-xs font-bold">Select a job post to review details</p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>

      {/* --- MOBILE/TABLET MODAL OVERLAY (lg:hidden) --- */}
      {selectedJob && mobileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 lg:hidden">
          <div className="relative w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start px-5 py-3.5 border-b border-slate-200">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">{selectedJob.title}</h2>
                <p className="text-xs text-slate-455 mt-0.5">{selectedJob.company?.companyName}</p>
              </div>
              <button
                onClick={() => { setMobileModalOpen(false); setIsApplying(false); }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-5">
              
              {!isApplying ? (
                <>
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl text-[10px] font-semibold text-slate-500">
                    <div>
                      <p className="text-slate-400">Job Type</p>
                      <p className="text-slate-900 font-bold mt-0.5">{selectedJob.type}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Workplace</p>
                      <p className="text-slate-900 font-bold mt-0.5">{selectedJob.workplace}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-805 mb-1">Overview</h4>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{selectedJob.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                    <button
                      onClick={() => setMobileModalOpen(false)}
                      className="rounded-lg border border-slate-205 px-4 py-2 text-xs font-semibold text-slate-600"
                    >
                      Close
                    </button>
                    
                    {isAuthenticated ? (
                      isCandidate ? (
                        <button
                          onClick={() => setIsApplying(true)}
                          className="rounded-lg bg-indigo-650 px-4 py-2 text-xs font-bold text-white shadow"
                        >
                          Apply Now
                        </button>
                      ) : null
                    ) : (
                      <Link
                        to="/login"
                        className="rounded-lg bg-indigo-650 px-4 py-2 text-xs font-bold text-white text-center shadow"
                      >
                        Login to Apply
                      </Link>
                    )}
                  </div>
                </>
              ) : (
                /* Mobile form */
                <form onSubmit={handleApplySubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">Attach Resume</label>
                    <div className="grid grid-cols-1 gap-2">
                      <div
                        onClick={() => profile?.resume ? setUseProfileResume(true) : toast.error('Upload profile CV first')}
                        className={`border rounded-lg p-3 cursor-pointer text-center text-xs font-semibold ${
                          useProfileResume ? 'border-indigo-600 bg-indigo-50/20 text-indigo-600' : 'border-slate-200'
                        }`}
                      >
                        Use Profile Resume ({profile?.resumeOriginalName || 'Resume.pdf'})
                      </div>
                      <div
                        onClick={() => setUseProfileResume(false)}
                        className={`border rounded-lg p-3 cursor-pointer text-center text-xs font-semibold ${
                          !useProfileResume ? 'border-indigo-600 bg-indigo-50/20 text-indigo-600' : 'border-slate-200'
                        }`}
                      >
                        Upload Custom CV {!useProfileResume && resumeFile && `(${resumeFile.name})`}
                      </div>
                    </div>

                    {!useProfileResume && (
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        required
                        onChange={(e) => setResumeFile(e.target.files[0])}
                        className="w-full text-xs"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cover Letter</label>
                    <textarea
                      rows={3}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      className="w-full border rounded-lg p-2.5 text-xs focus:outline-none focus:border-indigo-650"
                    ></textarea>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setIsApplying(false)}
                      className="rounded-lg border border-slate-205 px-4 py-2 text-xs font-semibold text-slate-600"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitLoading}
                      className="rounded-lg bg-indigo-650 px-4 py-2 text-xs font-bold text-white"
                    >
                      {submitLoading ? 'Submitting...' : 'Submit'}
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Jobs;
