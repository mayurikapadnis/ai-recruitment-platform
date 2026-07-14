import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, Video, MapPin, Phone, Clock, MessageCircle, AlertCircle } from 'lucide-react';

const CandidateInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await api.get('/interviews/candidate/all');
        if (response.data.success) {
          setInterviews(response.data.interviews);
        }
      } catch (error) {
        console.error('Error fetching interviews:', error.message);
        toast.error('Failed to load interviews schedule.');
      } finally {
        setLoading(false);
      }
    };
    fetchInterviews();
  }, []);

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
        <h1 className="text-2xl font-extrabold text-slate-900">Interviews Schedule</h1>
        <p className="text-sm text-slate-500 mt-1">Review scheduled meetings and previous interview evaluations.</p>
      </div>

      {interviews.length === 0 ? (
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-12">
          <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No interviews scheduled</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2">
            You don't have any interviews on the calendar yet. Recruiters will reach out and schedule them if your applications match criteria.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {interviews.map((int) => {
            const dateObj = new Date(int.date);
            const formattedDate = dateObj.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            const formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            return (
              <div
                key={int._id}
                className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col md:flex-row"
              >
                {/* Date highlight bar */}
                <div className={`p-6 md:w-48 text-center flex flex-col justify-center items-center shrink-0 ${
                  int.status === 'Completed' ? 'bg-emerald-50 text-emerald-805 border-b md:border-b-0 md:border-r border-emerald-100' :
                  int.status === 'Cancelled' ? 'bg-rose-50 text-rose-805 border-b md:border-b-0 md:border-r border-rose-100' :
                  'bg-indigo-50/50 text-indigo-650 border-b md:border-b-0 md:border-r border-slate-200'
                }`}>
                  <Calendar className="h-6 w-6 mb-2" />
                  <p className="text-xs font-bold uppercase tracking-wider">Date Scheduled</p>
                  <p className="text-sm font-extrabold mt-1">{dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
                  <p className="text-xs font-semibold mt-0.5">{formattedTime}</p>
                </div>

                {/* Details side */}
                <div className="p-6 flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{int.title}</h3>
                      <p className="text-xs text-slate-500 font-semibold mt-0.5">
                        For <strong>{int.job?.title}</strong> at <strong>{int.company?.companyName}</strong>
                      </p>
                    </div>

                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      int.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' :
                      int.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' :
                      int.status === 'Rescheduled' ? 'bg-amber-50 text-amber-700' :
                      'bg-indigo-50 text-indigo-700'
                    }`}>
                      {int.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium text-slate-600 pt-2 border-t border-slate-100">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                      <span>Duration: {int.duration} minutes</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {int.type === 'Virtual' && (
                        <>
                          <Video className="h-4 w-4 text-indigo-500 shrink-0" />
                          {int.meetingLink ? (
                            <a href={int.meetingLink} target="_blank" rel="noreferrer" className="text-indigo-650 hover:underline truncate">
                              Join video meeting
                            </a>
                          ) : (
                            <span className="text-slate-400">Video Link pending</span>
                          )}
                        </>
                      )}
                      {int.type === 'In-Person' && (
                        <>
                          <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                          <span className="truncate">{int.location || 'Location details pending'}</span>
                        </>
                      )}
                      {int.type === 'Phone' && (
                        <>
                          <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Phone Interview</span>
                        </>
                      )}
                    </div>
                  </div>

                  {int.notes && (
                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-xs">
                      <span className="font-bold text-slate-700 block">Interview Notes:</span>
                      <p className="text-slate-600 mt-1">{int.notes}</p>
                    </div>
                  )}

                  {/* Feedback widget for Completed interviews */}
                  {int.status === 'Completed' && int.feedback && (
                    <div className="bg-emerald-50/20 border border-emerald-100 p-4 rounded-xl flex items-start space-x-2.5">
                      <MessageCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-emerald-900">Post-Interview Evaluation</span>
                          {int.rating && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-705 px-1.5 py-0.5 rounded font-bold">
                              Rating: {int.rating}/5
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-emerald-950 mt-1 leading-relaxed">{int.feedback}</p>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default CandidateInterviews;
