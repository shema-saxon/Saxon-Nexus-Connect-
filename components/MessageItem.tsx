
import React from 'react';
import { Message, User, Attachment } from '../types';

interface MessageItemProps {
  message: Message;
  isOwn: boolean;
  sender?: User;
  allMessages: Message[];
  onReply: (message: Message) => void;
  onSave?: (messageId: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  isSaved?: boolean;
  showReplyText?: boolean;
}

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const FileIcon: React.FC<{ type: string; className?: string }> = ({ type, className = "w-6 h-6" }) => {
  if (type.includes('pdf')) return <svg xmlns="http://www.w3.org/2000/svg" className={`${className} text-red-500`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15h3a1 1 0 0 1 0 2H9v-4h3"/></svg>;
  if (type.includes('sheet') || type.includes('excel') || type.includes('csv')) return <svg xmlns="http://www.w3.org/2000/svg" className={`${className} text-green-500`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/><line x1="8" y1="9" x2="10" y2="9"/></svg>;
  if (type.includes('word') || type.includes('document')) return <svg xmlns="http://www.w3.org/2000/svg" className={`${className} text-blue-500`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h6"/><path d="M10 9h4"/></svg>;
  if (type.includes('zip') || type.includes('compressed') || type.includes('tar')) return <svg xmlns="http://www.w3.org/2000/svg" className={`${className} text-yellow-500`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 12v3"/><path d="M10 12h4"/><path d="M10 15h4"/><path d="M10 18h4"/></svg>;
  
  return <svg xmlns="http://www.w3.org/2000/svg" className={`${className} text-slate-400`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
};

const MessageItem: React.FC<MessageItemProps> = ({ message, isOwn, sender, allMessages, onReply, onSave, onDeleteMessage, isSaved, showReplyText }) => {
  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  const repliedMessage = message.replyToId ? allMessages.find(m => m.id === message.replyToId) : null;

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} w-full group animate-in fade-in slide-in-from-bottom-2 duration-300`}>
      <div className={`flex max-w-[85%] ${isOwn ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2`}>
        {!isOwn && (
          <img src={sender?.avatar} className="w-8 h-8 rounded-lg mb-1 flex-shrink-0 object-cover border border-slate-700 shadow-sm" alt="" />
        )}
        
        <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} ${isOwn ? 'mr-2' : 'ml-2'}`}>
          {!isOwn && (
            <span className="text-[10px] font-bold text-slate-500 mb-1 ml-1">{sender?.fullName}</span>
          )}
          
          <div className="relative">
            <div className={`rounded-2xl px-4 py-3 shadow-md ${isOwn ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'}`}>
              
              {/* Replied Context Preview */}
              {repliedMessage && (
                <div className="mb-2 p-2 bg-black/20 rounded-lg border-l-2 border-white/30 text-xs opacity-80 italic max-w-xs truncate backdrop-blur-sm">
                  <span className="block font-bold not-italic text-[10px] mb-0.5 text-blue-300">Replying to {repliedMessage.senderId === message.senderId ? 'themselves' : (allMessages.find(m => m.id === repliedMessage.id)?.senderId === sender?.id ? sender?.fullName : 'previous message')}</span>
                  {repliedMessage.content || 'Media message'}
                </div>
              )}

              {/* Content Rendering */}
              {message.content && (
                <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
              )}

              {/* Attachments */}
              {message.attachments && message.attachments.length > 0 && (
                <div className={`space-y-3 ${message.content ? 'mt-3' : ''}`}>
                  {message.attachments.map(att => (
                    <div key={att.id} className="rounded-xl overflow-hidden border border-white/10 bg-black/10 shadow-inner">
                      {att.type.startsWith('image/') && (
                        <div className="relative group/att">
                          <img src={att.url} alt={att.name} className="max-w-full max-h-[400px] object-contain block mx-auto" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/att:opacity-100 transition-opacity flex items-center justify-center">
                            <a href={att.url} download={att.name} className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-md transition-all">
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            </a>
                          </div>
                        </div>
                      )}
                      {att.type.startsWith('video/') && <video src={att.url} controls className="max-w-full max-h-96" />}
                      {att.type.startsWith('audio/') && <audio src={att.url} controls className="w-full max-w-[280px] mt-1" />}
                      {!att.type.startsWith('image/') && !att.type.startsWith('video/') && !att.type.startsWith('audio/') && (
                        <a href={att.url} download={att.name} className="flex items-center space-x-3 p-4 bg-slate-900/40 hover:bg-slate-900/60 transition-colors group/file">
                          <div className="p-2.5 bg-slate-800 rounded-lg group-hover/file:bg-slate-700 transition-colors">
                            <FileIcon type={att.type} />
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-bold truncate leading-tight mb-0.5">{att.name}</p>
                            <p className="text-[10px] opacity-50 font-medium">{formatSize(att.size)}</p>
                          </div>
                          <div className="text-blue-400 group-hover/file:translate-y-0.5 transition-transform">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 16v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                          </div>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {showReplyText && (
                <div className="mt-3 pt-2 border-t border-white/10">
                  <button 
                    onClick={() => onReply(message)}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${isOwn ? 'bg-blue-500 hover:bg-blue-400 text-white' : 'bg-slate-700 hover:bg-slate-600 text-blue-400'}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 13L5 9l4-4"/><path d="M5 9h11a4 4 0 0 1 0 8h-1"/></svg>
                    <span>Reply Now</span>
                  </button>
                </div>
              )}
            </div>

            {/* Inline Actions */}
            <div className={`absolute top-0 ${isOwn ? '-left-24' : '-right-24'} flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all`}>
              <button 
                onClick={() => {
                  if (message.content) {
                    const utterance = new SpeechSynthesisUtterance(message.content);
                    window.speechSynthesis.speak(utterance);
                  }
                }}
                className="p-2 text-slate-500 hover:text-green-500 transition-all transform hover:scale-110 active:scale-90"
                title="Speak message"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              </button>
              <button 
                onClick={() => onReply(message)}
                className="p-2 text-slate-500 hover:text-blue-500 transition-all transform hover:scale-110 active:scale-90"
                title="Reply to message"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 13L5 9l4-4"/><path d="M5 9h11a4 4 0 0 1 0 8h-1"/></svg>
              </button>
              <button 
                onClick={() => onSave?.(message.id)}
                className={`p-2 transition-all transform hover:scale-110 active:scale-90 ${isSaved ? 'text-amber-400' : 'text-slate-500 hover:text-amber-400'}`}
                title={isSaved ? "Unsave message" : "Save message"}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
              </button>
              {isOwn && (
                <button 
                  onClick={() => onDeleteMessage?.(message.id)}
                  className="p-2 text-slate-500 hover:text-red-500 transition-all transform hover:scale-110 active:scale-90"
                  title="Unsend message"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
              )}
            </div>
          </div>
          
          <span className="text-[10px] text-slate-600 mt-1.5 font-bold tracking-tighter uppercase">{time}</span>
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
