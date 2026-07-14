import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ShieldCheck, ToggleLeft, ToggleRight, Trash2, Users, Search } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users/admin/users');
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error.message);
      toast.error('Failed to load users database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      const response = await api.put(`/users/admin/users/${userId}/status`, { status: newStatus });
      if (response.data.success) {
        toast.success(`User status updated to ${newStatus}`);
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, status: newStatus } : u));
      }
    } catch (error) {
      toast.error('Failed to change user status.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to permanently delete this user account? This cannot be undone.')) return;
    try {
      const response = await api.delete(`/users/admin/users/${userId}`);
      if (response.data.success) {
        toast.success('User deleted successfully.');
        setUsers(prev => prev.filter(u => u._id !== userId));
      }
    } catch (error) {
      toast.error('Failed to delete user.');
    }
  };

  // Filter Logic
  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter ? u.role === roleFilter : true;
    return matchesSearch && matchesRole;
  });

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
        <h1 className="text-2xl font-extrabold text-slate-900">User Directory</h1>
        <p className="text-sm text-slate-500 mt-1">Review register metadata, toggle active states, or remove platform users.</p>
      </div>

      {/* Filter and search controllers */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search email or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-650"
          />
        </div>

        {/* Role Select */}
        <div className="w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none"
          >
            <option value="">All Portal Roles</option>
            <option value="Candidate">Candidate</option>
            <option value="Recruiter">Employer</option>
            <option value="Admin">Administrator</option>
          </select>
        </div>

      </div>

      {/* Users Database Table */}
      {filteredUsers.length === 0 ? (
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-12">
          <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-808">No users found</h3>
          <p className="text-sm text-slate-500 mt-2">No profiles matched your search parameters.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-150 text-slate-400 font-semibold uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">User Details</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredUsers.map((userObj) => (
                  <tr key={userObj._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="text-sm font-bold text-slate-900">{userObj.name}</p>
                      <p className="text-[10px] text-slate-400">{userObj.email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold ${
                        userObj.role === 'Admin' ? 'bg-purple-50 text-purple-700' :
                        userObj.role === 'Recruiter' ? 'bg-emerald-50 text-emerald-700' :
                        'bg-indigo-50 text-indigo-700'
                      }`}>
                        {userObj.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-550">{new Date(userObj.createdAt).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4">
                      {userObj.role === 'Admin' ? (
                        <span className="text-indigo-600 font-bold">System Default</span>
                      ) : (
                        <button
                          onClick={() => handleToggleStatus(userObj._id, userObj.status)}
                          className="flex items-center space-x-1"
                        >
                          {userObj.status === 'Active' ? (
                            <>
                              <ToggleRight className="h-5 w-5 text-indigo-600" />
                              <span className="text-indigo-650 font-bold">Active</span>
                            </>
                          ) : (
                            <>
                              <ToggleLeft className="h-5 w-5 text-rose-500" />
                              <span className="text-rose-600 font-bold">Suspended</span>
                            </>
                          )}
                        </button>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {userObj.role !== 'Admin' && (
                        <button
                          onClick={() => handleDeleteUser(userObj._id)}
                          className="p-1.5 border border-slate-200 hover:border-rose-300 rounded-lg text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminUsers;
