import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  LayoutDashboard, User, FileUp, Send, Bookmark, Calendar, Bell, LogOut, 
  Menu, X, Briefcase, PlusSquare, BarChart2, ShieldAlert, ChevronRight, Check
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Build menu links according to role
  const getSidebarLinks = () => {
    switch (user?.role) {
      case 'Candidate':
        return [
          { name: 'Dashboard', path: '/candidate/dashboard', icon: LayoutDashboard },
          { name: 'My Profile', path: '/candidate/profile', icon: User },
          { name: 'Resume Upload', path: '/candidate/resume', icon: FileUp },
          { name: 'Applications', path: '/candidate/applications', icon: Send },
          { name: 'Saved Jobs', path: '/candidate/saved', icon: Bookmark },
          { name: 'Interviews', path: '/candidate/interviews', icon: Calendar },
          { name: 'Notifications', path: '/candidate/notifications', icon: Bell },
        ];
      case 'Recruiter':
        return [
          { name: 'Dashboard', path: '/recruiter/dashboard', icon: LayoutDashboard },
          { name: 'Post a Job', path: '/recruiter/post-job', icon: PlusSquare },
          { name: 'Manage Jobs', path: '/recruiter/manage-jobs', icon: Briefcase },
          { name: 'Company Profile', path: '/recruiter/profile', icon: User },
          { name: 'Interviews', path: '/recruiter/interviews', icon: Calendar },
        ];
      case 'Admin':
        return [
          { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'User Management', path: '/admin/users', icon: ShieldAlert },
          { name: 'Job Catalogs', path: '/admin/jobs', icon: Briefcase },
          { name: 'Analytics & Reports', path: '/admin/analytics', icon: BarChart2 },
        ];
      default:
        return [];
    }
  };

  const links = getSidebarLinks();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      
      {/* --- Sidebar Desktop --- */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-slate-900 text-slate-300 border-r border-slate-800">
        {/* Brand logo */}
        <div className="flex h-16 items-center px-6 border-b border-slate-800">
          <Link to="/" className="flex items-center space-x-2 text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-indigo-600 font-bold text-base shadow">
              AI
            </div>
            <span className="text-lg font-bold text-white tracking-wide">RecruitFlow</span>
          </Link>
        </div>

        {/* Sidebar user header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600/20 text-indigo-400 font-bold">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-indigo-400 font-medium capitalize">{user?.role} Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                      : 'hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer Logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex w-full items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* --- Sidebar Mobile Sheet Drawer --- */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/60 backdrop-blur-sm">
          <div className="relative flex flex-col w-full max-w-xs bg-slate-900 text-slate-300 animate-slide-in">
            {/* Close button */}
            <div className="absolute top-0 right-0 pt-4 pr-4">
              <button
                onClick={() => setSidebarOpen(false)}
                className="flex items-center justify-center h-10 w-10 rounded-full text-slate-400 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Brand Logo */}
            <div className="flex h-16 items-center px-6 border-b border-slate-800">
              <Link to="/" className="flex items-center space-x-2 text-white">
                <div className="flex h-8 w-8 items-center justify-center rounded bg-indigo-600 font-bold text-base">
                  AI
                </div>
                <span className="text-lg font-bold text-white">RecruitFlow</span>
              </Link>
            </div>

            {/* Navigation links mobile */}
            <nav className="flex-grow overflow-y-auto px-4 py-6 space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition-all ${
                        isActive 
                          ? 'bg-indigo-600 text-white' 
                          : 'hover:bg-slate-800 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-800">
              <button
                onClick={handleLogout}
                className="flex w-full items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium text-rose-400 hover:bg-rose-950/20"
              >
                <LogOut className="h-5 w-5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Main Page Container Area --- */}
      <div className="flex flex-col flex-1 overflow-hidden">
        
        {/* --- Top Header bar --- */}
        <header className="flex h-16 items-center justify-between bg-white border-b border-slate-200 px-4 md:px-6 z-30 shadow-sm shadow-slate-100/50">
          
          {/* Hamburger toggle button */}
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-slate-500 hover:bg-slate-100 focus:outline-none"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            {/* Title / Info for current panel */}
            <span className="hidden sm:inline-block ml-4 text-xs font-semibold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-full">
              {user?.role} Portal
            </span>
          </div>

          {/* User controls (Notifications / Profile Menu) */}
          <div className="flex items-center space-x-4">
            
            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full focus:outline-none transition-colors"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Overlay Menu */}
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                    <span className="text-sm font-semibold text-slate-800">Notifications</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllAsRead}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-sm text-slate-400">
                        No notifications found.
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((notif) => (
                        <div 
                          key={notif._id} 
                          onClick={() => markAsRead(notif._id)}
                          className={`px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer text-left ${!notif.read ? 'bg-indigo-50/30' : ''}`}
                        >
                          <div className="flex justify-between items-start">
                            <p className="text-xs font-semibold text-slate-800 truncate">{notif.title}</p>
                            {!notif.read && (
                              <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{notif.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{new Date(notif.createdAt).toLocaleDateString()}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-2 border-t border-slate-200 bg-slate-50 text-center">
                    <Link 
                      to={user?.role === 'Candidate' ? '/candidate/notifications' : '#'}
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      View all notification logs
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown Avatar */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center space-x-2 text-slate-700 hover:text-indigo-600 focus:outline-none"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-slate-700 font-bold border border-slate-300">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden md:inline text-sm font-semibold">{user?.name}</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden z-50 py-1">
                  <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-xs text-slate-400">Signed in as</p>
                    <p className="text-xs font-semibold text-slate-800 truncate">{user?.email}</p>
                  </div>
                  {user?.role === 'Candidate' && (
                    <Link
                      to="/candidate/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      My Profile
                    </Link>
                  )}
                  {user?.role === 'Recruiter' && (
                    <Link
                      to="/recruiter/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      Company Profile
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* --- Main Dashboard Workspace (Scrolling Area) --- */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50">
          <Outlet />
        </main>
      </div>

    </div>
  );
};

export default DashboardLayout;
