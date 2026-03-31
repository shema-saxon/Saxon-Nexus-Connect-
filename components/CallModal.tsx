
import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';

interface CallModalProps {
  type: 'voice' | 'video';
  targetUser: User;
  onClose: () => void;
}

const CallModal: React.FC<CallModalProps> = ({ type, targetUser, onClose }) => {
  const [status, setStatus] = useState<'calling' | 'connected' | 'ended'>('calling');
  const [duration, setDuration] = useState(0);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let interval: any;
    if (status === 'connected') {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    const startMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: type === 'video',
          audio: true
        });
        streamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        
        // Simulate connection after 2 seconds
        setTimeout(() => {
          setStatus('connected');
        }, 2000);
      } catch (err) {
        console.error("Error accessing media devices:", err);
        onClose();
      }
    };

    startMedia();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [type, onClose]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-4">
      <div className="bg-slate-900 w-full max-w-4xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col h-[80vh]">
        
        {/* Call Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img src={targetUser.avatar} className="w-12 h-12 rounded-2xl object-cover" alt="" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-900"></div>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{targetUser.fullName}</h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                {status === 'calling' ? 'Calling...' : `In Call • ${formatDuration(duration)}`}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
             <div className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-[10px] font-bold uppercase tracking-widest border border-blue-500/20">
               {type === 'video' ? 'Video Call' : 'Voice Call'}
             </div>
          </div>
        </div>

        {/* Call Content */}
        <div className="flex-1 relative bg-slate-950 flex items-center justify-center overflow-hidden">
          {type === 'video' ? (
            <>
              {/* Remote Video (Simulated) */}
              <div className="w-full h-full flex items-center justify-center">
                {status === 'connected' ? (
                  <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                    <img src={targetUser.avatar} className="w-full h-full object-cover opacity-40 blur-sm" alt="" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <img src={targetUser.avatar} className="w-32 h-32 rounded-full object-cover border-4 border-slate-700 shadow-2xl mb-4" alt="" />
                       <p className="text-slate-400 font-medium">Waiting for {targetUser.fullName} to enable camera...</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center animate-pulse">
                       <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                    </div>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Establishing Connection...</p>
                  </div>
                )}
              </div>

              {/* Local Video Preview */}
              <div className="absolute bottom-6 right-6 w-48 aspect-video bg-slate-800 rounded-2xl border-2 border-slate-700 shadow-2xl overflow-hidden z-10">
                <video 
                  ref={localVideoRef} 
                  autoPlay 
                  muted 
                  playsInline 
                  className="w-full h-full object-cover mirror"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/50 rounded text-[8px] font-bold text-white uppercase tracking-widest">You</div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center space-y-8">
              <div className="relative">
                <div className={`absolute inset-0 bg-blue-500/20 rounded-full blur-2xl transition-all duration-1000 ${status === 'connected' ? 'scale-150 opacity-100' : 'scale-100 opacity-0'}`}></div>
                <img src={targetUser.avatar} className="w-48 h-48 rounded-full object-cover border-8 border-slate-800 shadow-2xl relative z-10" alt="" />
                {status === 'connected' && (
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-1 z-20">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="w-1 bg-blue-500 rounded-full animate-bounce" style={{ height: `${Math.random() * 20 + 10}px`, animationDelay: `${i * 0.1}s` }}></div>
                    ))}
                  </div>
                )}
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-2">{targetUser.fullName}</h3>
                <p className="text-slate-500 font-medium">{status === 'calling' ? 'Calling...' : 'Connected'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Call Controls */}
        <div className="p-8 bg-slate-900 flex items-center justify-center space-x-6 border-t border-slate-800">
          <button className="w-14 h-14 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all flex items-center justify-center shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
          </button>
          
          <button 
            onClick={onClose}
            className="w-16 h-16 rounded-full bg-red-600 text-white hover:bg-red-700 transition-all flex items-center justify-center shadow-xl shadow-red-600/20 transform active:scale-90"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/></svg>
          </button>

          <button className="w-14 h-14 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all flex items-center justify-center shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </div>
      </div>
      
      <style>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
};

export default CallModal;
