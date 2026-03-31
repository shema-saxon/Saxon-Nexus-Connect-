
import React, { useState, useRef, useEffect } from 'react';

interface MediaRecorderModalProps {
  onClose: () => void;
  onSave: (blob: Blob, type: 'audio' | 'video' | 'photo') => void;
}

const MediaRecorderModal: React.FC<MediaRecorderModalProps> = ({ onClose, onSave }) => {
  const [mode, setMode] = useState<'audio' | 'video' | 'photo'>('video');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  
  // Hardware Selection
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('');
  const [selectedMic, setSelectedMic] = useState<string>('');
  const [isMonitoring, setIsMonitoring] = useState(false);
  
  // Audio Analysis State
  const [audioLevel, setAudioLevel] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const activeRequestRef = useRef<string | null>(null);
  
  // Audio API Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const monitorNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    loadDevices();
    return () => {
      clearAll();
    };
  }, []);

  useEffect(() => {
    const requestId = Math.random().toString(36).substring(7);
    activeRequestRef.current = requestId;
    stopAllTracks();
    const timeoutId = setTimeout(() => {
      if (activeRequestRef.current === requestId) {
        startStream(requestId);
      }
    }, 100);
    return () => clearTimeout(timeoutId);
  }, [mode, selectedCamera, selectedMic]);

  useEffect(() => {
    if (monitorNodeRef.current && audioContextRef.current) {
      monitorNodeRef.current.gain.value = isMonitoring ? 1 : 0;
    }
  }, [isMonitoring]);

  const loadDevices = async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      setDevices(allDevices);
      const videoDevs = allDevices.filter(d => d.kind === 'videoinput');
      const audioDevs = allDevices.filter(d => d.kind === 'audioinput');
      if (videoDevs.length && !selectedCamera) setSelectedCamera(videoDevs[0].deviceId);
      if (audioDevs.length && !selectedMic) setSelectedMic(audioDevs[0].deviceId);
    } catch (e) {
      console.error("Failed to list devices", e);
    }
  };

  const setupAudioAnalysis = (stream: MediaStream) => {
    if (audioContextRef.current) audioContextRef.current.close();
    
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    const monitorGain = audioContext.createGain();
    
    analyser.fftSize = 256;
    source.connect(analyser);
    
    monitorGain.gain.value = isMonitoring ? 1 : 0;
    source.connect(monitorGain);
    monitorGain.connect(audioContext.destination);
    
    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    monitorNodeRef.current = monitorGain;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateLevel = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
      setAudioLevel(sum / bufferLength);
      animationFrameRef.current = requestAnimationFrame(updateLevel);
    };
    updateLevel();
  };

  const stopAllTracks = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (animationFrameRef.current) {
      window.cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const clearAll = () => {
    activeRequestRef.current = null;
    if (timerRef.current) window.clearInterval(timerRef.current);
    stopAllTracks();
    if (audioContextRef.current) audioContextRef.current.close();
    setAudioLevel(0);
    setIsRecording(false);
  };

  const startStream = async (requestId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const constraints: MediaStreamConstraints = {
        audio: selectedMic ? { deviceId: { exact: selectedMic } } : true,
        video: (mode === 'video' || mode === 'photo') ? {
          deviceId: selectedCamera ? { exact: selectedCamera } : undefined,
          facingMode: 'user'
        } : false
      };
      
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      if (activeRequestRef.current !== requestId) {
        newStream.getTracks().forEach(t => t.stop());
        return;
      }

      setStream(newStream);
      setupAudioAnalysis(newStream);
      
      if (videoRef.current && (mode === 'video' || mode === 'photo')) {
        videoRef.current.srcObject = newStream;
        try { await videoRef.current.play(); } catch (e) {}
      }
      setIsLoading(false);
    } catch (err: any) {
      if (activeRequestRef.current !== requestId) return;
      setError('Camera or Microphone access denied.');
      setIsLoading(false);
    }
  };

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          onSave(blob, 'photo');
          onClose();
        }
      }, 'image/jpeg', 0.95);
    }
  };

  const toggleRecording = () => {
    if (mode === 'photo') {
      takePhoto();
      return;
    }

    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      if (timerRef.current) window.clearInterval(timerRef.current);
    } else {
      if (!stream) return;
      chunksRef.current = [];
      try {
        const recorder = new MediaRecorder(stream, {
          mimeType: mode === 'audio' ? 'audio/webm' : 'video/webm'
        });
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: mode === 'audio' ? 'audio/webm' : 'video/webm' });
          onSave(blob, mode);
          onClose();
        };
        recorder.start(200);
        setIsRecording(true);
        setDuration(0);
        timerRef.current = window.setInterval(() => setDuration(prev => prev + 1), 1000);
      } catch (e) {
        setError("Recording format not supported.");
      }
    }
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl">
      <div className="bg-slate-900 w-full max-w-5xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-auto max-h-[850px]">
        
        {/* Viewport Area */}
        <div className="flex-1 flex flex-col bg-black overflow-hidden relative border-r border-slate-800">
          <div className="flex-1 relative flex items-center justify-center min-h-[350px]">
            {isLoading ? (
              <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Syncing Feed</p>
              </div>
            ) : error ? (
              <div className="p-10 text-center">
                <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
                <p className="text-slate-300 text-xs font-bold mb-6">{error}</p>
                <button onClick={() => startStream(Math.random().toString())} className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all">Retry Link</button>
              </div>
            ) : (
              <>
                {(mode === 'video' || mode === 'photo') ? (
                  <video ref={videoRef} autoPlay muted playsInline className={`w-full h-full object-cover transition-all duration-700 ${isRecording ? 'scale-105' : 'scale-100 opacity-80'}`} />
                ) : (
                  <div className="flex flex-col items-center">
                    <div className={`w-40 h-40 rounded-full flex items-center justify-center mb-8 transition-all duration-700 ${isRecording ? 'bg-blue-600/20 ring-4 ring-blue-500/30' : 'bg-slate-800 shadow-2xl'}`}>
                       <div className="relative">
                          <svg xmlns="http://www.w3.org/2000/svg" className={`w-16 h-16 ${isRecording ? 'text-blue-500' : 'text-slate-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
                          {isTranslating && <div className="absolute -top-2 -right-2 bg-purple-500 text-[8px] font-black px-1.5 py-0.5 rounded-full text-white animate-pulse">AI</div>}
                       </div>
                    </div>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">{isTranslating ? 'Translation Active' : 'Audio Capture'}</p>
                  </div>
                )}
                
                {/* Visualizer */}
                <div className="absolute bottom-8 left-8 right-8 flex items-end space-x-1.5 h-14 bg-black/40 backdrop-blur-xl rounded-2xl p-4 border border-white/5">
                  {[...Array(32)].map((_, i) => {
                    const level = Math.max(4, (audioLevel / 128) * 45 * (0.7 + Math.random() * 0.6));
                    return (
                      <div 
                        key={i} 
                        className={`flex-1 transition-all duration-75 rounded-full ${level > 35 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : level > 25 ? 'bg-yellow-400' : 'bg-blue-400'}`} 
                        style={{ height: `${level}px`, opacity: isRecording ? 1 : 0.3 }}
                      />
                    );
                  })}
                </div>
              </>
            )}
            
            {isRecording && (
              <div className="absolute top-8 left-8 flex items-center space-x-4 bg-red-600 px-5 py-2.5 rounded-2xl shadow-2xl">
                <div className="w-2.5 h-2.5 bg-white rounded-full animate-ping"></div>
                <span className="text-[10px] font-black text-white tracking-[0.2em]">LIVE RECORD</span>
                <span className="text-xs font-mono text-white/90 border-l border-white/30 pl-4">{formatDuration(duration)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="w-full md:w-96 p-8 flex flex-col bg-slate-900 overflow-y-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-white font-black text-sm uppercase tracking-[0.1em]">AI Production Lab</h3>
              <p className="text-[10px] text-slate-500 font-bold">READY TO CAPTURE • V3.2</p>
            </div>
            <div className="flex items-center space-x-2">
              <button onClick={clearAll} className="p-2 text-slate-500 hover:text-red-400 transition-colors" title="Clear / Reset">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
              </button>
              <button onClick={onClose} className="p-2 text-slate-500 hover:text-white transition-colors" disabled={isRecording}>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>

          <div className="space-y-10 flex-1">
            {/* Mode Matrix */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Master Mode</label>
              <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800/50">
                {['video', 'audio', 'photo'].map((m) => (
                  <button 
                    key={m}
                    disabled={isRecording || isLoading}
                    onClick={() => setMode(m as any)}
                    className={`py-2.5 text-[9px] font-black rounded-xl transition-all uppercase tracking-widest ${mode === m ? 'bg-slate-800 text-blue-400 shadow-lg scale-[1.02]' : 'text-slate-600 hover:text-slate-400'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Hardware Patchbay */}
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Visual Feed</label>
                <select 
                  value={selectedCamera}
                  onChange={(e) => setSelectedCamera(e.target.value)}
                  disabled={isRecording || mode === 'audio'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-20 transition-all font-bold"
                >
                  {devices.filter(d => d.kind === 'videoinput').map(d => (
                    <option key={d.deviceId} value={d.deviceId}>{d.label || `Unit ${d.deviceId.slice(0,4)}`}</option>
                  ))}
                  {devices.filter(d => d.kind === 'videoinput').length === 0 && <option>No Cam Found</option>}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Audio Input</label>
                <select 
                  value={selectedMic}
                  onChange={(e) => setSelectedMic(e.target.value)}
                  disabled={isRecording}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-20 transition-all font-bold"
                >
                  {devices.filter(d => d.kind === 'audioinput').map(d => (
                    <option key={d.deviceId} value={d.deviceId}>{d.label || `Mic ${d.deviceId.slice(0,4)}`}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* AI Lab & Monitor */}
            <div className="pt-6 border-t border-slate-800">
               <div className="flex items-center justify-between mb-5">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Speaker Monitor</span>
                    <span className="text-[8px] text-slate-500 uppercase font-black">Live Feedback Loop</span>
                  </div>
                  <button 
                    onClick={() => setIsMonitoring(!isMonitoring)}
                    className={`w-12 h-6 rounded-full relative transition-all duration-300 ${isMonitoring ? 'bg-blue-600' : 'bg-slate-800 shadow-inner'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${isMonitoring ? 'right-1' : 'left-1'}`}></div>
                  </button>
               </div>

               {mode === 'audio' && (
                 <div className="flex items-center justify-between mb-5 group">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest">AI Voice Translate</span>
                      <span className="text-[8px] text-slate-500 uppercase font-black">Automatic Multilingual Lab</span>
                    </div>
                    <button 
                      onClick={() => setIsTranslating(!isTranslating)}
                      className={`w-12 h-6 rounded-full relative transition-all duration-300 ${isTranslating ? 'bg-purple-600 shadow-[0_0_10px_rgba(147,51,234,0.5)]' : 'bg-slate-800'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isTranslating ? 'right-1' : 'left-1'}`}></div>
                    </button>
                 </div>
               )}

               <div className="space-y-2 mt-4">
                  <div className="flex justify-between text-[8px] font-black text-slate-500 uppercase tracking-widest">
                    <span>Input DB</span>
                    <span>Peak - 0.0dB</span>
                  </div>
                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className={`h-full transition-all duration-75 ${audioLevel > 115 ? 'bg-red-500' : 'bg-blue-500'}`} 
                      style={{ width: `${Math.min(100, (audioLevel/128)*100)}%` }}
                    />
                  </div>
               </div>
            </div>
          </div>

          {/* Master Shutter */}
          <div className="mt-12 pt-10 border-t border-slate-800 flex flex-col items-center">
            <button 
              onClick={toggleRecording}
              disabled={isLoading || !!error}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all transform active:scale-90 disabled:opacity-20 group relative ${
                isRecording ? 'bg-white shadow-[0_0_40px_rgba(255,255,255,0.3)]' : 
                mode === 'photo' ? 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_40px_rgba(37,99,235,0.3)]' : 
                'bg-red-600 hover:bg-red-500 shadow-[0_0_40px_rgba(220,38,38,0.3)]'
              }`}
            >
              <div className={`absolute -inset-3 border-2 rounded-full border-white/10 transition-all group-hover:scale-110 ${isRecording ? 'animate-ping' : ''}`}></div>
              {mode === 'photo' ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              ) : isRecording ? (
                <div className="w-10 h-10 bg-slate-900 rounded-2xl"></div>
              ) : (
                <div className="w-10 h-10 bg-white rounded-full"></div>
              )}
            </button>
            <p className="mt-8 text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">
              {mode === 'photo' ? 'Capture Moment' : isRecording ? 'Cut Sequence' : 'Start Stream'}
            </p>
          </div>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default MediaRecorderModal;
