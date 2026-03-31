
import React, { useState, useRef, useEffect } from 'react';
import { User, Message, Attachment } from '../types';
import MessageItem from './MessageItem';
import MediaRecorderModal from './MediaRecorderModal';
import CallModal from './CallModal';

interface ChatRoomProps {
  currentUser: User;
  messages: Message[];
  targetUser?: User;
  activeTab: string;
  onSendMessage: (content: string, type: Message['type'], attachments?: Attachment[], replyToId?: string) => void;
  onSaveMessage: (messageId: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  allUsers: User[];
  allMessages: Message[];
}

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const ChatRoom: React.FC<ChatRoomProps> = ({ 
  currentUser, 
  messages, 
  targetUser, 
  activeTab,
  onSendMessage,
  onSaveMessage,
  onDeleteMessage,
  allUsers,
  allMessages
}) => {
  const [inputText, setInputText] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<Attachment[]>([]);
  const [isRecordingModalOpen, setIsRecordingModalOpen] = useState(false);
  const [activeCall, setActiveCall] = useState<{ type: 'voice' | 'video', target: User } | null>(null);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (replyingTo && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [replyingTo]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && pendingAttachments.length === 0) return;

    let type: Message['type'] = 'text';
    if (pendingAttachments.length > 0) {
      const first = pendingAttachments[0].type;
      if (first.startsWith('image/')) type = 'image';
      else if (first.startsWith('video/')) type = 'video';
      else if (first.startsWith('audio/')) type = 'audio';
      else type = 'file';
    }

    onSendMessage(inputText, type, pendingAttachments, replyingTo?.id);
    setInputText('');
    setPendingAttachments([]);
    setReplyingTo(null);
  };

  const processFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessingFiles(true);

    const newAttachments: Attachment[] = [];
    const promises = Array.from(files).map((file: File) => {
      return new Promise<void>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          newAttachments.push({
            id: `att-${Date.now()}-${Math.random()}`,
            name: (file as any).webkitRelativePath || file.name,
            type: file.type || 'application/octet-stream',
            url: base64,
            size: file.size
          });
          resolve();
        };
        reader.readAsDataURL(file);
      });
    });

    await Promise.all(promises);
    setPendingAttachments(prev => [...prev, ...newAttachments]);
    setIsProcessingFiles(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (folderInputRef.current) folderInputRef.current.value = '';
  };

  const handleMediaRecorded = (blob: Blob, type: 'audio' | 'video') => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      const attachment: Attachment = {
        id: `att-${Date.now()}`,
        name: `Recorded ${type} ${new Date().toLocaleString()}`,
        type: type === 'audio' ? 'audio/webm' : 'video/webm',
        url: base64,
        size: blob.size
      };
      onSendMessage(`Recorded ${type}`, type, [attachment], replyingTo?.id);
      setReplyingTo(null);
    };
    reader.readAsDataURL(blob);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900 relative">
      <header className="h-16 px-6 flex items-center justify-between border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          {activeTab === 'global' ? (
            <>
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              </div>
              <div>
                <h2 className="text-sm font-bold text-white leading-tight">Global Activity</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">All Saxon Connect</p>
              </div>
            </>
          ) : activeTab === 'messages' ? (
            <>
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </div>
              <div>
                <h2 className="text-sm font-bold text-white leading-tight">All Messages</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Inbox & Outbox</p>
              </div>
            </>
          ) : activeTab === 'saved-messages' ? (
            <>
              <div className="p-2 bg-amber-500/10 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
              </div>
              <div>
                <h2 className="text-sm font-bold text-white leading-tight">Saved Messages</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Personal Bookmarks</p>
              </div>
            </>
          ) : (
            <>
              <div className="relative">
                <img src={targetUser?.avatar} className="w-10 h-10 rounded-xl object-cover" alt="" />
                {targetUser?.isOnline && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-900"></div>
                )}
              </div>
              <div>
                <h2 className="text-sm font-bold text-white leading-tight">{targetUser?.fullName} {currentUser.role === 'admin' && <span className="text-[10px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded ml-1">MONITORING</span>}</h2>
                <p className={`text-[10px] font-bold uppercase tracking-widest ${targetUser?.isOnline ? 'text-green-500' : 'text-slate-500'}`}>
                  {targetUser?.isOnline ? 'Active Now' : 'Offline'}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Call Actions */}
        {activeTab !== 'global' && activeTab !== 'messages' && activeTab !== 'saved-messages' && targetUser && (
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setActiveCall({ type: 'voice', target: targetUser })}
              className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl transition-all"
              title="Voice Call"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            </button>
            <button 
              onClick={() => setActiveCall({ type: 'video', target: targetUser })}
              className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl transition-all"
              title="Video Call"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
            </button>
          </div>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-20 space-y-4">
             <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <p className="text-lg font-medium">{
                activeTab === 'saved-messages' ? 'No saved messages yet.' : 
                activeTab === 'messages' ? 'Your message history is empty.' :
                activeTab === 'global' ? 'No activity found.' :
                'No messages yet.'
              }</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageItem 
              key={msg.id} 
              message={msg} 
              isOwn={msg.senderId === currentUser.id}
              sender={allUsers.find(u => u.id === msg.senderId)}
              allMessages={allMessages}
              onReply={(m) => setReplyingTo(m)}
              onSave={onSaveMessage}
              onDeleteMessage={onDeleteMessage}
              isSaved={currentUser.savedMessageIds?.includes(msg.id)}
              showReplyText={activeTab === 'messages' || activeTab === 'global'}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {activeTab !== 'saved-messages' && (
        <div className="p-4 bg-slate-900 border-t border-slate-800">
          <form onSubmit={handleSend} className="max-w-5xl mx-auto flex flex-col space-y-3">
            
            {/* Reply Context Bar */}
            {replyingTo && (
              <div className="flex items-center justify-between bg-slate-800/50 border-l-4 border-blue-500 p-3 rounded-r-xl animate-in slide-in-from-bottom-2">
                <div className="overflow-hidden">
                  <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Replying to {allUsers.find(u => u.id === replyingTo.senderId)?.fullName}</p>
                  <p className="text-xs text-slate-400 truncate italic mt-0.5">"{replyingTo.content || 'Media'}"</p>
                </div>
                <button 
                  type="button" 
                  onClick={() => setReplyingTo(null)}
                  className="p-1 text-slate-500 hover:text-white transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            )}

            {/* Pending Attachments */}
            {(pendingAttachments.length > 0 || isProcessingFiles) && (
              <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-700/50">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center">
                    {isProcessingFiles && <div className="w-3 h-3 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mr-2"></div>}
                    {isProcessingFiles ? 'Processing Files...' : `${pendingAttachments.length} Attachment(s) ready`}
                  </span>
                  {!isProcessingFiles && pendingAttachments.length > 0 && (
                    <button 
                      type="button" 
                      onClick={() => setPendingAttachments([])}
                      className="text-[10px] font-bold text-red-400 hover:text-red-300 uppercase transition-colors"
                    >
                      Clear All
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 overflow-x-auto max-h-40 scrollbar-hide pb-1">
                  {pendingAttachments.map(att => (
                    <div key={att.id} className="relative group bg-slate-800 border border-slate-700 rounded-lg p-2 pr-10 flex items-center space-x-2 min-w-[160px] max-w-[260px] shadow-sm">
                      <div className="w-9 h-9 flex-shrink-0 bg-slate-700 rounded-md flex items-center justify-center overflow-hidden border border-slate-600">
                        {att.type.startsWith('image/') ? (
                          <img src={att.url} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                        )}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-[10px] text-slate-200 truncate font-bold">{att.name}</p>
                        <p className="text-[9px] text-slate-500 font-medium">{formatSize(att.size)}</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setPendingAttachments(prev => prev.filter(a => a.id !== att.id))} 
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-red-400 transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-end space-x-2">
              <div className="flex-1 flex flex-col bg-slate-800 rounded-2xl border border-slate-700 p-2 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all shadow-inner">
                <textarea 
                  ref={textareaRef}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  className="w-full bg-transparent border-none text-white text-sm focus:ring-0 resize-none px-2 py-1 placeholder-slate-500"
                  placeholder={
                    activeTab === 'messages' 
                      ? (replyingTo ? `Replying to ${allUsers.find(u => u.id === replyingTo.senderId)?.fullName}...` : "Select a message to reply...") 
                      : `Message ${activeTab === 'global' ? 'everyone' : (targetUser?.fullName || '...') }...`
                  }
                  rows={1}
                  disabled={activeTab === 'messages' && !replyingTo}
                />
                <div className="flex items-center justify-between mt-1 px-1">
                  <div className="flex items-center space-x-1">
                    <button type="button" onClick={() => fileInputRef.current?.click()} disabled={activeTab === 'messages' && !replyingTo} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-30" title="Attach files">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.51a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                    </button>
                    <button type="button" onClick={() => folderInputRef.current?.click()} disabled={activeTab === 'messages' && !replyingTo} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-30" title="Attach folder">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                    </button>
                    <button type="button" onClick={() => setIsRecordingModalOpen(true)} disabled={activeTab === 'messages' && !replyingTo} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-30" title="Record media">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                    </button>
                  </div>
                  <button type="submit" disabled={(!inputText.trim() && pendingAttachments.length === 0) || isProcessingFiles || (activeTab === 'messages' && !replyingTo)} className="p-2 bg-blue-600 disabled:bg-slate-700 text-white rounded-xl shadow-lg transition-all transform active:scale-95 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      <input type="file" ref={fileInputRef} onChange={(e) => processFiles(e.target.files)} className="hidden" multiple />
      <input type="file" ref={folderInputRef} onChange={(e) => processFiles(e.target.files)} className="hidden" {...({ webkitdirectory: "true", directory: "true" } as any)} multiple />

      {isRecordingModalOpen && (
        <MediaRecorderModal onClose={() => setIsRecordingModalOpen(false)} onSave={handleMediaRecorded} />
      )}

      {activeCall && (
        <CallModal 
          type={activeCall.type} 
          targetUser={activeCall.target} 
          onClose={() => setActiveCall(null)} 
        />
      )}
    </div>
  );
};

export default ChatRoom;
