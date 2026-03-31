
import React, { useState } from 'react';
import { User } from '../types';
import ProfileModal from './ProfileModal';
import Footer from './Footer';

interface SidebarProps {
  currentUser: User;
  users: User[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onUpdateProfile: (userId: string, updates: Partial<User>) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentUser, users, activeTab, setActiveTab, onLogout, onUpdateProfile }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const approvedUsers = users.filter(u => u.isApproved && u.id !== currentUser.id);
  
  const filteredUsers = approvedUsers.filter(u => 
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="w-80 flex flex-col bg-slate-950 border-r border-slate-800">
      {/* Header Profile */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center space-x-4 mb-4">
          <button 
            onClick={() => setIsProfileOpen(true)}
            className="relative group block"
            title="Edit Profile"
          >
            <img src={currentUser.avatar} alt={currentUser.username} className="w-12 h-12 rounded-xl object-cover ring-2 ring-slate-800 group-hover:ring-blue-500 transition-all" />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-950"></div>
            <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </div>
          </button>
          <div className="flex-1 overflow-hidden">
            <h2 className="text-sm font-semibold text-white truncate">{currentUser.fullName}</h2>
            <p className="text-xs text-slate-500 font-medium truncate">@{currentUser.username}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
           <button 
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center justify-center space-x-2 py-2 px-3 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors text-xs font-medium"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <span>Profile</span>
          </button>
          <button 
            onClick={onLogout}
            className="flex items-center justify-center space-x-2 py-2 px-3 rounded-lg bg-slate-900 border border-slate-800 hover:bg-red-900/20 text-slate-400 hover:text-red-400 transition-colors text-xs font-medium"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col">
        {/* Main Channels */}
        <section className="mb-6">
          <h3 className="px-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Workspace</h3>
          <div className="space-y-1">
            <button 
              onClick={() => setActiveTab('global')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all ${activeTab === 'global' ? 'bg-blue-600/10 text-blue-400 font-medium' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              <span>Global Activity</span>
            </button>

            <button 
              onClick={() => setActiveTab('saved-messages')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all ${activeTab === 'saved-messages' ? 'bg-amber-500/10 text-amber-400 font-medium' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
              <span>Saved Messages</span>
            </button>
            
            {currentUser.role === 'admin' && (
              <button 
                onClick={() => setActiveTab('admin')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all ${activeTab === 'admin' ? 'bg-purple-600/10 text-purple-400 font-medium' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
                <span>Admin Panel</span>
              </button>
            )}
          </div>
        </section>

        {/* Messages Management */}
        <section className="mb-6">
          <h3 className="px-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Messages</h3>
          <div className="space-y-1">
            <button 
              onClick={() => setActiveTab('messages')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all ${activeTab === 'messages' ? 'bg-blue-600/10 text-blue-400 font-medium' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <span>All Messages</span>
            </button>
          </div>
        </section>

        {/* Private Messages */}
        <section className="mb-6">
          <div className="px-2 mb-4">
            <div className="relative group">
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              />
              <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </div>
          </div>

          <div className="flex items-center justify-between px-2 mb-3">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Direct Messages</h3>
            <span className="text-[10px] font-bold text-slate-600 bg-slate-900 px-1.5 py-0.5 rounded">{filteredUsers.length}</span>
          </div>
          <div className="space-y-1">
            {filteredUsers.map(user => (
              <button 
                key={user.id}
                onClick={() => setActiveTab(user.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all ${activeTab === user.id ? 'bg-blue-600/10 text-blue-400 font-medium' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
              >
                <div className="relative flex-shrink-0">
                  <img src={user.avatar} className="w-8 h-8 rounded-lg object-cover" alt={user.username} />
                  {user.isOnline && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-slate-950"></div>
                  )}
                </div>
                <div className="flex-1 text-left truncate">
                  <span className="text-sm block truncate">{user.fullName}</span>
                  <span className={`text-[10px] ${user.isOnline ? 'text-green-500' : 'text-slate-600'}`}>{user.isOnline ? 'Active' : 'Offline'}</span>
                </div>
              </button>
            ))}
            {filteredUsers.length === 0 && (
              <p className="px-3 py-2 text-xs text-slate-600 italic">
                {searchQuery ? `No results for "${searchQuery}"` : 'No direct chats available'}
              </p>
            )}
          </div>
        </section>
        
        {/* Sidebar Footer Section */}
        <div className="mt-auto">
          <Footer compact={true} />
        </div>
      </div>

      <div className="p-4 border-t border-slate-800 text-center">
        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Nexus Connect v1.0.5</p>
      </div>

      {isProfileOpen && (
        <ProfileModal 
          user={currentUser} 
          onClose={() => setIsProfileOpen(false)} 
          onUpdate={onUpdateProfile} 
        />
      )}
    </aside>
  );
};

export default Sidebar;
