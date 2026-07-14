import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  Briefcase, GraduationCap, Link2, Github, Linkedin, FileText, Plus, Trash2, Edit 
} from 'lucide-react';

const CandidateProfile = () => {
  const { profile, refreshProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form States
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  
  // Arrays
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);

  // Populate data when profile changes
  useEffect(() => {
    if (profile) {
      setTitle(profile.title || '');
      setBio(profile.bio || '');
      setSkills(profile.skills?.join(', ') || '');
      setGithubUrl(profile.githubUrl || '');
      setLinkedinUrl(profile.linkedinUrl || '');
      setPortfolioUrl(profile.portfolioUrl || '');
      setExperience(profile.experience || []);
      setEducation(profile.education || []);
    }
  }, [profile]);

  // Handlers for dynamic arrays
  const addExperience = () => {
    setExperience([...experience, { company: '', role: '', startDate: '', endDate: '', current: false, description: '' }]);
  };

  const removeExperience = (idx) => {
    setExperience(experience.filter((_, i) => i !== idx));
  };

  const handleExpChange = (idx, field, value) => {
    const updated = experience.map((item, i) => {
      if (i === idx) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setExperience(updated);
  };

  const addEducation = () => {
    setEducation([...education, { school: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', current: false }]);
  };

  const removeEducation = (idx) => {
    setEducation(education.filter((_, i) => i !== idx));
  };

  const handleEduChange = (idx, field, value) => {
    const updated = education.map((item, i) => {
      if (i === idx) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setEducation(updated);
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.put('/users/profile/candidate', {
        title,
        bio,
        skills,
        experience,
        education,
        githubUrl,
        linkedinUrl,
        portfolioUrl,
      });

      if (response.data.success) {
        toast.success('Profile updated successfully.');
        await refreshProfile();
        setIsEditing(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Profile Card Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-650 text-2xl font-bold border border-indigo-100">
              {profile?.user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{profile?.user?.name}</h2>
              <p className="text-sm text-indigo-600 font-semibold">{profile?.title || 'Tech Specialist'}</p>
              <p className="text-xs text-slate-400 mt-1">{profile?.user?.email}</p>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center space-x-1 px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm text-slate-700"
          >
            <Edit className="h-4 w-4" />
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        </div>

        {/* Edit Form or Static Details View */}
        {!isEditing ? (
          <div className="space-y-6">
            
            {/* Bio & Skills */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">About Me</h3>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {profile?.bio || 'Introduce yourself to employers...'}
                </p>
              </div>

              {profile?.skills?.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">Professional Skills</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((skill) => (
                      <span key={skill} className="rounded bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-750">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Experience timeline */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-850 uppercase tracking-wider mb-6 flex items-center space-x-2">
                <Briefcase className="h-4 w-4 text-slate-455" />
                <span>Work Experience</span>
              </h3>
              
              {experience.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">No experience logged. Click edit to add entries.</p>
              ) : (
                <div className="relative border-l border-slate-200 pl-6 space-y-8 ml-2">
                  {experience.map((exp, idx) => (
                    <div key={idx} className="relative">
                      {/* Timeline node */}
                      <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full bg-indigo-600 ring-4 ring-white"></span>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-bold text-slate-900">{exp.role}</h4>
                          <span className="text-[10px] text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded font-bold">
                            {new Date(exp.startDate).toLocaleDateString([], { month: 'short', year: 'numeric' })} - 
                            {exp.current ? ' Present' : exp.endDate ? new Date(exp.endDate).toLocaleDateString([], { month: 'short', year: 'numeric' }) : ''}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-500">{exp.company}</p>
                        <p className="text-xs text-slate-550 pt-2 leading-relaxed whitespace-pre-line">{exp.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Education timeline */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-855 uppercase tracking-wider mb-6 flex items-center space-x-2">
                <GraduationCap className="h-4 w-4 text-slate-455" />
                <span>Education Background</span>
              </h3>

              {education.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">No education records logged.</p>
              ) : (
                <div className="relative border-l border-slate-200 pl-6 space-y-8 ml-2">
                  {education.map((edu, idx) => (
                    <div key={idx} className="relative">
                      <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full bg-indigo-600 ring-4 ring-white"></span>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-bold text-slate-900">{edu.degree} in {edu.fieldOfStudy}</h4>
                          <span className="text-[10px] text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded font-bold">
                            {new Date(edu.startDate).getFullYear()} - 
                            {edu.current ? ' Present' : edu.endDate ? new Date(edu.endDate).getFullYear() : ''}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-500">{edu.school}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Contact links */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center space-x-2">
                <Link2 className="h-4 w-4 text-slate-400" />
                <span>Links & Portfolios</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {profile?.githubUrl && (
                  <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="flex items-center space-x-2 border border-slate-100 bg-slate-50/50 rounded-xl p-3 hover:bg-slate-50 transition-colors">
                    <Github className="h-5 w-5 text-slate-600" />
                    <span className="text-xs text-slate-700 font-semibold truncate">Github URL</span>
                  </a>
                )}
                {profile?.linkedinUrl && (
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center space-x-2 border border-slate-100 bg-slate-50/50 rounded-xl p-3 hover:bg-slate-50 transition-colors">
                    <Linkedin className="h-5 w-5 text-indigo-600" />
                    <span className="text-xs text-slate-700 font-semibold truncate">LinkedIn URL</span>
                  </a>
                )}
                {profile?.portfolioUrl && (
                  <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="flex items-center space-x-2 border border-slate-100 bg-slate-50/50 rounded-xl p-3 hover:bg-slate-50 transition-colors">
                    <FileText className="h-5 w-5 text-indigo-600" />
                    <span className="text-xs text-slate-700 font-semibold truncate">Portfolio Site</span>
                  </a>
                )}
              </div>
            </div>

          </div>
        ) : (
          /* Profile Edit Mode Form */
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Profile bio section */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Basic Information</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Professional Title</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Full Stack Engineer"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-indigo-650 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Professional Bio</label>
                <textarea
                  rows={4}
                  placeholder="Write a summary about your skills and goals..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-indigo-650 focus:outline-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Skills (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. React, Node.js, Mongoose, Python"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-indigo-650 focus:outline-none"
                />
              </div>
            </div>

            {/* Experience Edit items */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-800">Experience log</h3>
                <button
                  type="button"
                  onClick={addExperience}
                  className="flex items-center space-x-1 bg-indigo-50 text-indigo-600 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-indigo-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Experience</span>
                </button>
              </div>

              {experience.map((exp, idx) => (
                <div key={idx} className="border border-slate-100 p-4 rounded-xl relative space-y-4 bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => removeExperience(idx)}
                    className="absolute top-2 right-2 text-rose-500 hover:bg-rose-50 p-1.5 rounded-full"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Company</label>
                      <input
                        type="text"
                        required
                        value={exp.company}
                        onChange={(e) => handleExpChange(idx, 'company', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Role/Title</label>
                      <input
                        type="text"
                        required
                        value={exp.role}
                        onChange={(e) => handleExpChange(idx, 'role', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Start Date</label>
                      <input
                        type="date"
                        required
                        value={exp.startDate ? exp.startDate.split('T')[0] : ''}
                        onChange={(e) => handleExpChange(idx, 'startDate', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">End Date</label>
                      <input
                        type="date"
                        disabled={exp.current}
                        value={exp.endDate ? exp.endDate.split('T')[0] : ''}
                        onChange={(e) => handleExpChange(idx, 'endDate', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none disabled:bg-slate-100"
                      />
                    </div>
                    <div className="flex items-center space-x-2 pt-5">
                      <input
                        type="checkbox"
                        id={`exp-curr-${idx}`}
                        checked={exp.current}
                        onChange={(e) => handleExpChange(idx, 'current', e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600"
                      />
                      <label htmlFor={`exp-curr-${idx}`} className="text-xs font-semibold text-slate-600">Currently Employed Here</label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={exp.description}
                      onChange={(e) => handleExpChange(idx, 'description', e.target.value)}
                      className="w-full bg-white rounded-lg border border-slate-200 p-2.5 text-xs focus:border-indigo-600 focus:outline-none"
                    ></textarea>
                  </div>
                </div>
              ))}
            </div>

            {/* Education Edit items */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-800">Education log</h3>
                <button
                  type="button"
                  onClick={addEducation}
                  className="flex items-center space-x-1 bg-indigo-50 text-indigo-600 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-indigo-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Education</span>
                </button>
              </div>

              {education.map((edu, idx) => (
                <div key={idx} className="border border-slate-100 p-4 rounded-xl relative space-y-4 bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => removeEducation(idx)}
                    className="absolute top-2 right-2 text-rose-500 hover:bg-rose-50 p-1.5 rounded-full"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">School</label>
                      <input
                        type="text"
                        required
                        value={edu.school}
                        onChange={(e) => handleEduChange(idx, 'school', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Degree</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Bachelor of Science"
                        value={edu.degree}
                        onChange={(e) => handleEduChange(idx, 'degree', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Field of Study</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Computer Science"
                        value={edu.fieldOfStudy}
                        onChange={(e) => handleEduChange(idx, 'fieldOfStudy', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Start Date</label>
                      <input
                        type="date"
                        required
                        value={edu.startDate ? edu.startDate.split('T')[0] : ''}
                        onChange={(e) => handleEduChange(idx, 'startDate', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">End Date</label>
                      <input
                        type="date"
                        disabled={edu.current}
                        value={edu.endDate ? edu.endDate.split('T')[0] : ''}
                        onChange={(e) => handleEduChange(idx, 'endDate', e.target.value)}
                        className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-600 focus:outline-none disabled:bg-slate-100"
                      />
                    </div>
                    <div className="flex items-center space-x-2 pt-5">
                      <input
                        type="checkbox"
                        id={`edu-curr-${idx}`}
                        checked={edu.current}
                        onChange={(e) => handleEduChange(idx, 'current', e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600"
                      />
                      <label htmlFor={`edu-curr-${idx}`} className="text-xs font-semibold text-slate-600">Currently Enrolled</label>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Links and URL profile edits */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800">External Links</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">GitHub Profile</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-indigo-650 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">LinkedIn Profile</label>
                  <input
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    value={linkedinUrl}
                    onChange={(e) => setlinkedinUrl(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-indigo-650 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Portfolio website</label>
                  <input
                    type="url"
                    placeholder="https://portfolio.com"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-indigo-650 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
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
                  <span>Save Changes</span>
                )}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

export default CandidateProfile;
