import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FileUp, FileText, CheckCircle, Download, AlertCircle } from 'lucide-react';

const ResumeUpload = () => {
  const { profile, refreshProfile } = useAuth();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    // Check extensions
    const ext = selected.name.split('.').pop().toLowerCase();
    if (!['pdf', 'doc', 'docx'].includes(ext)) {
      toast.error('Invalid format. Please upload PDF, DOC, or DOCX files.');
      return;
    }

    setFile(selected);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file to upload first.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await api.post('/users/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        toast.success('Resume uploaded successfully!');
        setFile(null);
        await refreshProfile();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload resume file.');
    } finally {
      setUploading(false);
    }
  };

  // Convert local/Cloudinary URL for anchor reference
  const getResumeUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('/uploads')) {
      // Point directly to backend static files folder
      return `${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000'}${url}`;
    }
    return url;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 font-sans">Manage Resume</h1>
        <p className="text-sm text-slate-500 mt-1">Upload your primary resume to apply to jobs instantly.</p>
      </div>

      {/* Current Resume details card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 mb-4">Current Attachment</h3>
        
        {profile?.resume ? (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 border border-slate-100 p-4 rounded-xl">
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="h-10 w-10 shrink-0 bg-emerald-50 rounded-lg text-emerald-600 flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-800 truncate">{profile.resumeOriginalName || 'Resume.pdf'}</p>
                <div className="flex items-center space-x-1 text-xs text-emerald-600 font-semibold mt-0.5">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>Profile active and ready</span>
                </div>
              </div>
            </div>
            
            <a
              href={getResumeUrl(profile.resume)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1.5 px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors shrink-0 shadow-sm"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download / Preview</span>
            </a>
          </div>
        ) : (
          <div className="flex items-center space-x-3 bg-amber-50 border border-amber-100 text-amber-800 p-4 rounded-xl text-xs font-semibold">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <span>You have not uploaded a resume yet. Recruiters will not be able to review your profiles.</span>
          </div>
        )}
      </div>

      {/* Uploader section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-850 mb-4">Upload New Document</h3>
        
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl py-8 px-4 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors relative">
            <input
              type="file"
              id="resume-selector"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            <FileUp className="h-10 w-10 text-indigo-500 mb-2" />
            <p className="text-sm font-bold text-slate-700">Drag your resume file here or click to browse</p>
            <p className="text-xs text-slate-455 mt-1">Accepts PDF, DOC, DOCX up to 5MB size</p>
          </div>

          {/* Selected file info card */}
          {file && (
            <div className="bg-indigo-50/30 border border-indigo-100 p-3 rounded-lg flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-900 overflow-hidden">
                <FileText className="h-4 w-4 shrink-0 text-indigo-500" />
                <span className="truncate">{file.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-xs text-rose-500 font-bold hover:underline"
              >
                Clear
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || !file}
            className="w-full flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500 transition-colors disabled:bg-slate-400"
          >
            {uploading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <span>Upload Document</span>
            )}
          </button>

        </form>
      </div>

    </div>
  );
};

export default ResumeUpload;
