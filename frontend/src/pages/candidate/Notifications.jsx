import React, { useEffect } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, Check, Trash2, Info, AlertTriangle, AlertOctagon } from 'lucide-react';

const CandidateNotifications = () => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();

  // Mark all on open
  useEffect(() => {
    // Optional: mark all as read automatically, or let the user do it manually
  }, []);

  const getNotifIcon = (type) => {
    switch (type) {
      case 'success':
        return <Check className="h-4 w-4 text-emerald-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-amber-600" />;
      case 'error':
        return <AlertOctagon className="h-4 w-4 text-rose-600" />;
      default:
        return <Info className="h-4 w-4 text-indigo-650" />;
    }
  };

  const getIconBg = (type) => {
    switch (type) {
      case 'success':
        return 'bg-emerald-50';
      case 'warning':
        return 'bg-amber-50';
      case 'error':
        return 'bg-rose-50';
      default:
        return 'bg-indigo-50';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Notifications Log</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Keep track of your application and meeting status updates.</p>
        </div>
        
        {notifications.some(n => !n.read) && (
          <button
            onClick={markAllAsRead}
            className="flex items-center space-x-1.5 px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm bg-white"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-12">
          <Bell className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">All caught up</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2">
            No system notifications or alerts registered for your account.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm divide-y divide-slate-100">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              onClick={() => !notif.read && markAsRead(notif._id)}
              className={`p-4 flex gap-4 transition-colors cursor-pointer rounded-xl ${
                !notif.read ? 'bg-indigo-50/20' : 'hover:bg-slate-50/50'
              }`}
            >
              {/* Notification icon */}
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${getIconBg(notif.type)}`}>
                {getNotifIcon(notif.type)}
              </div>

              {/* Text content */}
              <div className="flex-1 space-y-0.5">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-bold text-slate-900">{notif.title}</h3>
                  <span className="text-[10px] text-slate-400 font-semibold">{new Date(notif.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-slate-505 leading-relaxed">{notif.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default CandidateNotifications;
