
import React, { useState } from 'react';
import { User } from '../types';

interface AdminDashboardProps {
  users: User[];
  onApprove: (id: string) => void;
  onRemove: (id: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, onApprove, onRemove }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showPasswordsInTable, setShowPasswordsInTable] = useState(false);
  
  const [newUser, setNewUser] = useState({ 
    fullName: '', 
    username: '', 
    password: '', 
    role: 'user' as User['role'] 
  });

  const pendingUsers = users.filter(u => !u.isApproved);
  const activeUsers = users.filter(u => u.isApproved);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.fullName || !newUser.username || !newUser.password) return;

    const userToAdd: User = {
      id: `u-admin-${Date.now()}`,
      fullName: newUser.fullName,
      username: newUser.username,
      password: newUser.password,
      role: newUser.role,
      isOnline: false,
      isApproved: true,
      avatar: `https://picsum.photos/seed/${newUser.username}/100`
    };

    const currentUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
    localStorage.setItem('nexus_users', JSON.stringify([...currentUsers, userToAdd]));
    window.dispatchEvent(new Event('storage'));
    
    alert(`User ${newUser.fullName} has been registered successfully.`);
    setIsAddModalOpen(false);
    setShowNewPassword(false);
    setNewUser({ fullName: '', username: '', password: '', role: 'user' });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900">
      {/* Header */}
      <div className="h-16 px-8 flex items-center justify-between border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-500/10 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-purple-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">Admin Console</h1>
            <p className="text-xs text-slate-500">Manage organization and users</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-blue-500/20"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <span>Register New User</span>
        </button>
      </div>

      {/* Stats */}
      <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl">
          <p className="text-slate-400 text-sm font-medium mb-1">Total Members</p>
          <p className="text-3xl font-bold text-white">{users.length}</p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl">
          <p className="text-slate-400 text-sm font-medium mb-1">Active Now</p>
          <p className="text-3xl font-bold text-green-500">{users.filter(u => u.isOnline).length}</p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl">
          <p className="text-slate-400 text-sm font-medium mb-1">Registration Policy</p>
          <p className="text-xs font-bold text-blue-400 uppercase tracking-tighter mt-2">Admin Only Mode Active</p>
        </div>
      </div>

      {/* Lists */}
      <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-8">
        {/* Pending Requests */}
        {pendingUsers.length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center">
              <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2 shadow-[0_0_8px_rgba(234,179,8,0.5)]"></span>
              Verification Required
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pendingUsers.map(user => (
                <div key={user.id} className="bg-slate-800 border border-slate-700 p-4 rounded-xl flex items-center justify-between group hover:border-slate-600 transition-colors shadow-sm">
                  <div className="flex items-center space-x-4">
                    <img src={user.avatar} className="w-12 h-12 rounded-lg object-cover" alt="" />
                    <div>
                      <h4 className="font-semibold text-white">{user.fullName}</h4>
                      <p className="text-xs text-slate-400">@{user.username}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => onApprove(user.id)}
                      className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                      Approve
                    </button>
                    <button 
                      onClick={() => onRemove(user.id)}
                      className="px-3 py-1.5 bg-slate-700 hover:bg-red-600 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Directory */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">User Directory</h2>
            <button 
              onClick={() => setShowPasswordsInTable(!showPasswordsInTable)}
              className="text-[10px] font-bold text-slate-500 hover:text-blue-400 uppercase tracking-widest flex items-center space-x-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>{showPasswordsInTable ? 'Hide Passwords' : 'Show Passwords'}</span>
            </button>
          </div>
          <div className="bg-slate-800/30 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/40">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Password</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {activeUsers.map(user => (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <img src={user.avatar} className="w-8 h-8 rounded-md object-cover" alt="" />
                        <div>
                          <p className="text-sm font-medium text-white">{user.fullName}</p>
                          <p className="text-[10px] text-slate-500">@{user.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                        <code className="text-[10px] bg-slate-900 px-2 py-1 rounded font-mono text-blue-400">
                          {showPasswordsInTable ? user.password : '••••••••'}
                        </code>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${user.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-slate-700 text-slate-300'}`}>
                        {user.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user.role !== 'admin' && (
                        <button 
                          onClick={() => onRemove(user.id)}
                          className="p-2 text-slate-500 hover:text-red-500 transition-colors inline-block"
                          title="Remove User"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
                          </svg>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Register User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-800 shadow-2xl overflow-hidden p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Register User</h2>
              <button 
                onClick={() => setIsAddModalOpen(false)} 
                className="p-2 text-slate-400 hover:text-white transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Full Name</label>
                <input 
                  type="text"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="e.g. Jane Smith"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Username</label>
                <input 
                  type="text"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="Unique ID"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Assigned Password</label>
                <div className="relative">
                  <input 
                    type={showNewPassword ? "text" : "password"}
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 pr-10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Provide a unique password"
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-white transition-colors"
                  >
                    {showNewPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Role</label>
                <select 
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as User['role'] })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-500/20 transition-all transform active:scale-[0.98]"
              >
                Register Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
