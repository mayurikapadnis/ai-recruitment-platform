import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  Calendar, Clock, Video, MapPin, Phone, MessageSquare, Trash2, X, Star, AlertTriangle
} from 'lucide-react';

const RecruiterInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reschedule Date Overlay States
  const [reschedulingInt, setReschedulingInt] = useState(null);
  const [reschedDate, setReschedDate] = useState('');
  
  // Feedback Overlay States
  const [feedbackInt, setFeedbackInt] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedbackNotes, setFeedbackNotes] = useState('');
  
  const [updating, setUpdating] = useState(false);

  const fetchInterviews = async () => {
    try {
      const response = await api.get('/interviews/recruiter/all');
      if (response.data.success) {
        setInterviews(response.data.interviews);
      }
    } catch (error) {
      console.error('Error fetching interviews:', error.message);
      toast.error('Failed to load interviews list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const handleCancelInterview = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this interview?')) return;
    try {
      const response = await api.put(`/interviews/${id}/cancel`);
      if (response.data.success) {
        toast.success('Interview cancelled successfully.');
        setInterviews(prev => prev.map(i => i._id === id ? { ...i, status: 'Cancelled' } : i));
      }
    } catch (error) {
      toast.error('Failed to cancel interview.');
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!reschedulingInt || !reschedDate) return;
    
    setUpdating(true);
    try {
      const response = await api.put(`/interviews/${reschedulingInt._id}`, {
        date: new Date(reschedDate).toISOString()
      });
      if (response.data.success) {
        toast.success('Interview rescheduled successfully!');
        setInterviews(prev => 
          prev.map(i => i._id === reschedulingInt._id ? { ...i, date: reschedDate, status: 'Rescheduled' } : i)
        );
        setReschedulingInt(null);
      }
    } catch (error) {
      toast.error('Failed to reschedule interview.');
    } finally {
      setUpdating(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackInt) return;

    setUpdating(true);
    try {
      const response = await api.put(`/interviews/${feedbackInt._id}/feedback`, {
        feedback: feedbackNotes,
        rating: Number(rating)
      });
      if (response.data.success) {
        toast.success('Interview evaluation saved successfully.');
        setInterviews(prev =>
          prev.map(i => i._id === feedbackInt._id ? { ...i, feedback: feedbackNotes, rating: Number(rating), status: 'Completed' } : i)
        );
        setFeedbackInt(null);
        setFeedbackNotes('');
      }
    } catch (error) {
      toast.error('Failed to save evaluation details.');
    } finally {
      setUpdating(false);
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
        <h1 className="text-2xl font-extrabold text-slate-900">Interviews Calendar</h1>
        <p className="text-sm text-slate-500 mt-1">Configure candidate meetings, edit appointments, and submit valuations.</p>
      </div>

      {interviews.length === 0 ? (
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-12">
          <Calendar className="h-12 w-12 text-slate-350 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No scheduled interviews</h3>
          <p className="text-sm text-slate-500 mt-2">Manage jobs and applicants to schedule calls.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((int) => {
            const dateObj = new Date(int.date);
            
            return (
              <div
                key={int._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6"
              >
                
                {/* Meeting core metadata details */}
                <div className="space-y-3 flex-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="text-base font-bold text-slate-905">{int.title}</h3>
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      int.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' :
                      int.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' :
                      int.status === 'Rescheduled' ? 'bg-amber-50 text-amber-700' :
                      'bg-indigo-50 text-indigo-750'
                    }`}>
                      {int.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 font-semibold">
                    With candidate: <strong>{int.candidate?.name}</strong> | Role: <strong>{int.job?.title}</strong>
                  </p>

                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-550 pt-1">
                    <span className="flex items-center space-x-1">
                      <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{dateObj.toLocaleDateString()} at {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      {int.type === 'Virtual' ? (
                        <>
                          <Video className="h-4 w-4 text-indigo-500 shrink-0" />
                          <span className="truncate max-w-[200px]">Virtual call</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>{int.type}</span>
                        </>
                      )}
                    </span>
                  </div>

                  {int.notes && (
                    <p className="text-xs text-slate-450 italic bg-slate-50 p-2 rounded-lg">Notes: "{int.notes}"</p>
                  )}

                  {int.status === 'Completed' && int.feedback && (
                    <div className="bg-emerald-50/20 border border-emerald-100 p-3 rounded-xl text-xs space-y-1">
                      <p className="font-bold text-emerald-900 flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-emerald-600 stroke-none" />
                        <span>Rating: {int.rating}/5</span>
                      </p>
                      <p className="text-emerald-950 font-medium">Feedback: "{int.feedback}"</p>
                    </div>
                  )}
                </div>

                {/* Operations side */}
                {int.status !== 'Completed' && int.status !== 'Cancelled' && (
                  <div className="flex flex-row md:flex-col justify-end items-center md:items-end gap-2.5 shrink-0 self-center md:self-stretch">
                    
                    <button
                      onClick={() => setFeedbackInt(int)}
                      className="bg-emerald-550 hover:bg-emerald-600 text-white font-bold px-3.5 py-2 rounded-lg text-xs shadow-sm transition-colors"
                    >
                      Log Evaluation
                    </button>

                    <button
                      onClick={() => {
                        setReschedulingInt(int);
                        setReschedDate(int.date ? int.date.split('.')[0] : ''); // format datetime-local
                      }}
                      className="border border-slate-200 hover:bg-slate-50 font-bold px-3.5 py-2 rounded-lg text-xs text-slate-700 transition-colors"
                    >
                      Reschedule
                    </button>

                    <button
                      onClick={() => handleCancelInterview(int._id)}
                      className="border border-rose-250 hover:bg-rose-50 font-bold px-3.5 py-2 rounded-lg text-xs text-rose-600 transition-colors"
                    >
                      Cancel Meeting
                    </button>

                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* --- Reschedule Modal Overlay --- */}
      {reschedulingInt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-105">
            <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm font-extrabold text-slate-800">Reschedule Meeting</h3>
              <button onClick={() => setReschedulingInt(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRescheduleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-655 mb-1">New Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={reschedDate}
                  onChange={(e) => setReschedDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-205 px-3 py-2 text-xs focus:outline-none focus:border-indigo-650"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReschedulingInt(null)}
                  className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded-lg bg-indigo-650 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- Feedback Evaluation Modal Overlay --- */}
      {feedbackInt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-105">
            <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm font-extrabold text-slate-800">Log Post-Interview Feedback</h3>
              <button onClick={() => setFeedbackInt(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleFeedbackSubmit} className="p-5 space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-655 mb-2">Technical rating (1 - 5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRating(val)}
                      className={`h-9 w-9 rounded-lg flex items-center justify-center font-bold text-xs transition-colors border ${
                        rating === val 
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow' 
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-655 mb-1">Feedback/Evaluation Notes</label>
                <textarea
                  rows={4}
                  required
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  placeholder="Summarize the candidate's performance, strengths, and alignment..."
                  className="w-full rounded-lg border border-slate-205 p-2.5 text-xs focus:outline-none focus:border-indigo-650"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFeedbackInt(null)}
                  className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 shadow"
                >
                  Complete Evaluation
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default RecruiterInterviews;
