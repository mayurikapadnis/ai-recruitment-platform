import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PlusSquare, ArrowLeft } from 'lucide-react';

const PostJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      type: 'Full-time',
      workplace: 'On-site',
      experienceLevel: 'Mid Level',
      salaryRange: { min: 40000, max: 120000, currency: 'USD' }
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Format inputs
      const skillsRequired = data.skillsInput ? data.skillsInput.split(',').map(s => s.trim()).filter(Boolean) : [];
      const requirements = data.requirementsInput ? data.requirementsInput.split('\n').map(s => s.trim()).filter(Boolean) : [];
      const responsibilities = data.responsibilitiesInput ? data.responsibilitiesInput.split('\n').map(s => s.trim()).filter(Boolean) : [];

      const payload = {
        title: data.title,
        description: data.description,
        location: data.location,
        type: data.type,
        workplace: data.workplace,
        experienceLevel: data.experienceLevel,
        skillsRequired,
        requirements,
        responsibilities,
        salaryRange: {
          min: Number(data.salaryRange.min),
          max: Number(data.salaryRange.max),
          currency: data.salaryRange.currency || 'USD',
        }
      };

      const response = await api.post('/jobs', payload);
      if (response.data.success) {
        toast.success('Job listing published successfully!');
        navigate('/recruiter/manage-jobs');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to publish job listing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 font-sans">Publish Opportunity</h1>
          <p className="text-sm text-slate-500 mt-0.5">Post an active job listing to matching developer pipelines.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-slate-700 mb-1">
              Job Title
            </label>
            <input
              type="text"
              id="title"
              placeholder="e.g. Senior Frontend Architect (React)"
              {...register('title', { required: 'Job title is required' })}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-650 focus:outline-none transition-colors"
            />
            {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-1">
              Description Overview
            </label>
            <textarea
              id="description"
              rows={5}
              placeholder="Provide a comprehensive role description..."
              {...register('description', { required: 'Job description is required' })}
              className="w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-indigo-650 focus:outline-none"
            ></textarea>
            {errors.description && <p className="text-xs text-rose-500 mt-1">{errors.description.message}</p>}
          </div>

          {/* Setting / Type / Level selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="workplace" className="block text-xs font-semibold text-slate-500 mb-1">Workplace Setting</label>
              <select
                id="workplace"
                {...register('workplace')}
                className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label htmlFor="type" className="block text-xs font-semibold text-slate-500 mb-1">Job Type</label>
              <select
                id="type"
                {...register('type')}
                className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label htmlFor="experienceLevel" className="block text-xs font-semibold text-slate-500 mb-1">Experience Level</label>
              <select
                id="experienceLevel"
                {...register('experienceLevel')}
                className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead / Executive">Lead / Executive</option>
              </select>
            </div>
          </div>

          {/* Location & Salary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="location" className="block text-sm font-semibold text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                id="location"
                placeholder="e.g. San Francisco, CA (or 'Anywhere' if fully remote)"
                {...register('location', { required: 'Location details are required' })}
                className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-indigo-650 focus:outline-none"
              />
              {errors.location && <p className="text-xs text-rose-500 mt-1">{errors.location.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Salary Range (Yearly)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  {...register('salaryRange.min', { required: true })}
                  className="w-1/2 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-600"
                />
                <input
                  type="number"
                  placeholder="Max"
                  {...register('salaryRange.max', { required: true })}
                  className="w-1/2 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>
          </div>

          {/* Skills Required */}
          <div>
            <label htmlFor="skillsInput" className="block text-sm font-semibold text-slate-700 mb-1">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              id="skillsInput"
              placeholder="e.g. React, TypeScript, Next.js, Redux"
              {...register('skillsInput')}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-650 focus:outline-none"
            />
          </div>

          {/* Requirements list */}
          <div>
            <label htmlFor="requirementsInput" className="block text-sm font-semibold text-slate-700 mb-1">
              Detailed Requirements (one per line)
            </label>
            <textarea
              id="requirementsInput"
              rows={4}
              placeholder="5+ years of experience with React&#10;Strong understanding of REST APIs&#10;Excellent communication skills..."
              {...register('requirementsInput')}
              className="w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-indigo-650 focus:outline-none"
            ></textarea>
          </div>

          {/* Responsibilities list */}
          <div>
            <label htmlFor="responsibilitiesInput" className="block text-sm font-semibold text-slate-700 mb-1">
              Role Responsibilities (one per line)
            </label>
            <textarea
              id="responsibilitiesInput"
              rows={4}
              placeholder="Architect clean React dashboard features&#10;Coordinate sprints with backend engineer team&#10;Write clean unit tests..."
              {...register('responsibilitiesInput')}
              className="w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-indigo-650 focus:outline-none"
            ></textarea>
          </div>

          {/* Actions footer */}
          <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow disabled:bg-slate-400"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                <span>Publish Listing</span>
              )}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
};

export default PostJob;
