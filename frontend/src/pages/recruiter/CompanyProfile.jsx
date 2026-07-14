import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Building, Upload, Globe, MapPin, Users, Link2, Info } from 'lucide-react';

const CompanyProfile = () => {
  const { profile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);

  // States
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  useEffect(() => {
    if (profile) {
      setCompanyName(profile.companyName || '');
      setCompanyWebsite(profile.companyWebsite || '');
      setIndustry(profile.industry || '');
      setCompanySize(profile.companySize || '');
      setDescription(profile.description || '');
      setLocation(profile.location || '');
      setLinkedinUrl(profile.linkedinUrl || '');
    }
  }, [profile]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLogoUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await api.post('/users/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        toast.success('Company logo uploaded successfully!');
        await refreshProfile();
      }
    } catch (error) {
      toast.error('Failed to upload logo.');
    } finally {
      setLogoUploading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.put('/users/profile/recruiter', {
        companyName,
        companyWebsite,
        industry,
        companySize,
        description,
        location,
        linkedinUrl,
      });

      if (response.data.success) {
        toast.success('Company details saved successfully.');
        await refreshProfile();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update company profile.');
    } finally {
      setLoading(false);
    }
  };

  const getLogoUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('/uploads')) {
      return `${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000'}${url}`;
    }
    return url;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-slate-905 font-sans">Company Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Configure company details displayed on job postings and listings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Logo Uploader Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4 lg:col-span-1 h-fit">
          <div className="relative group">
            <div className="h-28 w-28 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 overflow-hidden text-slate-400">
              {profile?.companyLogo ? (
                <img src={getLogoUrl(profile.companyLogo)} alt="Company Logo" className="h-full w-full object-cover" />
              ) : (
                <Building className="h-10 w-10" />
              )}
            </div>
            {logoUploading && (
              <div className="absolute inset-0 bg-slate-900/40 rounded-2xl flex items-center justify-center text-white text-xs font-semibold">
                Uploading...
              </div>
            )}
          </div>

          <div>
            <input
              type="file"
              id="logo-selector"
              accept=".jpg,.jpeg,.png"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <label
              htmlFor="logo-selector"
              className="flex items-center space-x-1 px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer shadow-sm"
            >
              <Upload className="h-3.5 w-3.5 text-slate-500" />
              <span>Upload New Logo</span>
            </label>
            <p className="text-[10px] text-slate-400 mt-2">Supports JPG, PNG formats up to 2MB size</p>
          </div>
        </div>

        {/* Right Side: Form details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-indigo-650"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Website URL</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-indigo-650"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Office Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="e.g. SF, California"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-indigo-650"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Industry Sectors</label>
                <input
                  type="text"
                  placeholder="e.g. Fintech, SaaS"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-indigo-650"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Company Size</label>
                <select
                  value={companySize}
                  onChange={(e) => setCompanySize(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs focus:outline-none"
                >
                  <option value="">Select Size</option>
                  <option value="1-10">1 - 10 employees</option>
                  <option value="11-50">11 - 50 employees</option>
                  <option value="51-200">51 - 200 employees</option>
                  <option value="201-500">201 - 500 employees</option>
                  <option value="500+">500+ employees</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">About Company / Description</label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write description about company's work and culture..."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm focus:outline-none focus:border-indigo-650"
              ></textarea>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1 flex items-center space-x-1">
                  <Link2 className="h-3.5 w-3.5 text-slate-400" />
                  <span>Company LinkedIn Page</span>
                </label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/company/..."
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-indigo-650"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow disabled:bg-slate-400"
              >
                {loading ? 'Saving...' : 'Save Profile Details'}
              </button>
            </div>

          </form>
        </div>

      </div>

    </div>
  );
};

export default CompanyProfile;
