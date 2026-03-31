
import React, { useState, useEffect, useCallback } from 'react';
import { User, Message, AuthState, UserRole, Attachment } from './types';
import { INITIAL_USERS, INITIAL_MESSAGES } from './constants';
import Login from './components/Login';
import MainLayout from './components/MainLayout';
import Footer from './components/Footer';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });
  const [users, setUsers] = useState<User[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // Sync data from localStorage and listen for updates from other tabs
  const loadData = useCallback(() => {
    const savedUsers = localStorage.getItem('nexus_users');
    const savedMessages = localStorage.getItem('nexus_messages');
    
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      setUsers(INITIAL_USERS);
      localStorage.setItem('nexus_users', JSON.stringify(INITIAL_USERS));
    }

    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    } else {
      setMessages(INITIAL_MESSAGES);
      localStorage.setItem('nexus_messages', JSON.stringify(INITIAL_MESSAGES));
    }
  }, []);

  useEffect(() => {
    loadData();

    // Listen for storage changes from other tabs to simulate real-time
    const handleStorageChange = (e: StorageEvent | CustomEvent) => {
      loadData();
      
      // If a login happened in another tab, show notification
      const lastLogin = localStorage.getItem('nexus_last_login');
      if (lastLogin) {
        const loginData = JSON.parse(lastLogin);
        // Don't notify self
        if (loginData.userId !== auth.user?.id && Date.now() - loginData.timestamp < 2000) {
          showNotification(`${loginData.name} just logged in!`);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    // Custom event for same-tab updates if needed
    window.addEventListener('nexus_update', handleStorageChange as any);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('nexus_update', handleStorageChange as any);
    };
  }, [loadData, auth.user?.id]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 5000);
  };

  const handleLogin = (username: string, password?: string) => {
    // Re-fetch users from local storage to get most recent state
    const currentUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
    const user = currentUsers.find((u: User) => u.username === username);
    
    if (user) {
      if (user.password !== password) {
        alert('Incorrect password.');
        return;
      }
      if (!user.isApproved) {
        alert('Your account is pending admin approval.');
        return;
      }
      
      const updatedUsers = currentUsers.map((u: User) => 
        u.id === user.id ? { ...u, isOnline: true } : u
      );
      
      const loggedInUser = { ...user, isOnline: true };
      
      // Update local storage and state
      localStorage.setItem('nexus_users', JSON.stringify(updatedUsers));
      localStorage.setItem('nexus_last_login', JSON.stringify({
        userId: user.id,
        name: user.fullName,
        timestamp: Date.now()
      }));
      
      setAuth({ user: loggedInUser, isAuthenticated: true });
      setUsers(updatedUsers);
      
      // Notify other tabs
      window.dispatchEvent(new Event('storage'));
      showNotification(`Welcome back, ${user.fullName}!`);
    } else {
      alert('Access denied. No account found for this username. Please contact your System Administrator.');
    }
  };

  const handleUpdateProfile = (userId: string, updates: Partial<User>) => {
    const updatedUsers = users.map(u => u.id === userId ? { ...u, ...updates } : u);
    setUsers(updatedUsers);
    localStorage.setItem('nexus_users', JSON.stringify(updatedUsers));
    
    if (auth.user?.id === userId) {
      setAuth(prev => ({ ...prev, user: { ...prev.user!, ...updates } }));
    }
    window.dispatchEvent(new Event('storage'));
  };

  const handleSaveMessage = (messageId: string) => {
    if (!auth.user) return;
    
    const currentSaved = auth.user.savedMessageIds || [];
    const isSaved = currentSaved.includes(messageId);
    
    const newSaved = isSaved 
      ? currentSaved.filter(id => id !== messageId)
      : [...currentSaved, messageId];
      
    handleUpdateProfile(auth.user.id, { savedMessageIds: newSaved });
    showNotification(isSaved ? 'Message removed from saved.' : 'Message saved successfully!');
  };

  const handleDeleteMessage = (messageId: string) => {
    setMessages(prev => prev.filter(m => m.id !== messageId));
    showNotification('Message deleted successfully!');
  };

  const handleLogout = () => {
    if (auth.user) {
      const updatedUsers = users.map(u => u.id === auth.user!.id ? { ...u, isOnline: false } : u);
      setUsers(updatedUsers);
      localStorage.setItem('nexus_users', JSON.stringify(updatedUsers));
      window.dispatchEvent(new Event('storage'));
    }
    setAuth({ user: null, isAuthenticated: false });
  };

  const setMessagesAndSync = (newMessages: Message[] | ((prev: Message[]) => Message[])) => {
    const updated = typeof newMessages === 'function' ? newMessages(messages) : newMessages;
    setMessages(updated);
    localStorage.setItem('nexus_messages', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
  };

  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 overflow-x-hidden">
        <div className="flex-1 flex items-center justify-center p-4">
          <Login onLogin={handleLogin} />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <>
      <MainLayout 
        currentUser={auth.user!} 
        onLogout={handleLogout}
        users={users}
        setUsers={(u) => {
            const next = typeof u === 'function' ? u(users) : u;
            setUsers(next);
            localStorage.setItem('nexus_users', JSON.stringify(next));
            window.dispatchEvent(new Event('storage'));
        }}
        messages={messages}
        setMessages={setMessagesAndSync}
        onUpdateProfile={handleUpdateProfile}
        onSaveMessage={handleSaveMessage}
        onDeleteMessage={handleDeleteMessage}
      />
      {notification && (
        <div className="fixed bottom-6 right-6 z-[100] bg-blue-600 text-white px-6 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-10 flex items-center space-x-3 border border-white/20">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <p className="text-sm font-bold">{notification}</p>
        </div>
      )}
    </>
  );
};

export default App;
