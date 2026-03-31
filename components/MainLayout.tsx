
import React, { useState } from 'react';
import { User, Message, Attachment } from '../types';
import Sidebar from './Sidebar';
import ChatRoom from './ChatRoom';
import AdminDashboard from './AdminDashboard';

interface MainLayoutProps {
  currentUser: User;
  onLogout: () => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  onUpdateProfile: (userId: string, updates: Partial<User>) => void;
  onSaveMessage: (messageId: string) => void;
  onDeleteMessage: (messageId: string) => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ 
  currentUser, 
  onLogout, 
  users, 
  setUsers, 
  messages, 
  setMessages,
  onUpdateProfile,
  onSaveMessage,
  onDeleteMessage
}) => {
  const [activeTab, setActiveTab] = useState<string>('global');

  const selectedTarget = activeTab === 'admin' || activeTab === 'saved-messages' || activeTab === 'messages' || activeTab === 'global'
    ? null 
    : users.find(u => u.id === activeTab);

  const filteredMessages = messages.filter(m => {
    // Combined Messages (Inbox + Outbox)
    if (activeTab === 'messages') {
      return m.senderId === currentUser.id || m.receiverId === currentUser.id;
    }

    // Global Activity
    if (activeTab === 'global') {
      if (currentUser.role === 'admin') return true;
      return !m.receiverId || m.senderId === currentUser.id || m.receiverId === currentUser.id;
    }

    // Saved Messages
    if (activeTab === 'saved-messages') {
      return currentUser.savedMessageIds?.includes(m.id);
    }
    
    // Admin View has no chat messages directly
    if (activeTab === 'admin') {
      return false;
    }

    // --- Private Message Visibility Logic ---
    // If the current user is an Admin, they see ALL messages involving the selectedTarget (activeTab)
    if (currentUser.role === 'admin') {
      return m.senderId === activeTab || m.receiverId === activeTab;
    }

    // If the current user is a regular User, they only see messages between themselves and the selectedTarget
    return (m.senderId === currentUser.id && m.receiverId === activeTab) ||
           (m.senderId === activeTab && m.receiverId === currentUser.id);
  });

  const messagesToDisplay = filteredMessages;

  const handleSendMessage = (content: string, type: Message['type'], attachments?: Attachment[], replyToId?: string) => {
    let receiverId: string | undefined = (activeTab === 'messages' || activeTab === 'saved-messages' || activeTab === 'global') ? undefined : activeTab;

    // If we are replying, we should target the original sender
    if (replyToId) {
      const parentMsg = messages.find(m => m.id === replyToId);
      if (parentMsg) {
        // Reply to the sender of the original message
        // If the original message was sent by the current user, reply to the original receiver
        receiverId = parentMsg.senderId === currentUser.id ? parentMsg.receiverId : parentMsg.senderId;
      }
    }

    const newMessage: Message = {
      id: `m-${Date.now()}`,
      senderId: currentUser.id,
      receiverId,
      replyToId: replyToId,
      content,
      timestamp: Date.now(),
      type,
      attachments
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleApproveUser = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isApproved: true } : u));
  };

  const handleRemoveUser = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-200">
      <Sidebar 
        currentUser={currentUser}
        users={users}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={onLogout}
        onUpdateProfile={onUpdateProfile}
      />

      <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-900 shadow-2xl">
        {activeTab === 'admin' && currentUser.role === 'admin' ? (
          <AdminDashboard 
            users={users} 
            onApprove={handleApproveUser} 
            onRemove={handleRemoveUser}
            onUpdateUser={onUpdateProfile}
          />
        ) : (
          <ChatRoom 
            currentUser={currentUser}
            messages={messagesToDisplay}
            targetUser={selectedTarget || undefined}
            activeTab={activeTab}
            onSendMessage={handleSendMessage}
            onSaveMessage={onSaveMessage}
            onDeleteMessage={onDeleteMessage}
            allUsers={users}
            allMessages={messages} // Pass all messages for reply context lookups
          />
        )}
      </main>
    </div>
  );
};

export default MainLayout;
