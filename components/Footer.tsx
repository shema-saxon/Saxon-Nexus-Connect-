
import React from 'react';

interface FooterProps {
  compact?: boolean;
}

const Footer: React.FC<FooterProps> = ({ compact = false }) => {
  const gmailLink = "https://mail.google.com/mail/u/0/#inbox?compose=GTvVlcSHxGwnzRVhzvDVRZVTpGrbTrTskVJkDgznkVKNXncpjlcQrhqLzhDVXwTSxbrXZbHnhdJfp";
  const instagramLink = "https://www.instagram.com/saxon_2305/";
  const linkedinLink = "https://www.linkedin.com/feed/";

  if (compact) {
    return (
      <div className="px-4 py-4 border-t border-slate-800/50 mt-auto flex flex-col space-y-3">
        <a 
          href={gmailLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-2 text-[10px] text-slate-500 hover:text-blue-400 transition-colors uppercase font-bold tracking-widest group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          <span>Support Mail</span>
        </a>
        <a 
          href={instagramLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-2 text-[10px] text-slate-500 hover:text-pink-400 transition-colors uppercase font-bold tracking-widest group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
          <span>Instagram</span>
        </a>
        <a 
          href={linkedinLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-2 text-[10px] text-slate-500 hover:text-blue-500 transition-colors uppercase font-bold tracking-widest group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
          <span>Network</span>
        </a>
      </div>
    );
  }

  return (
    <footer className="w-full py-12 px-4 mt-auto">
      <div className="max-w-xl mx-auto flex flex-col items-center space-y-6">
        <div className="flex items-center space-x-6 md:space-x-12">
           <a 
            href={gmailLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-3 text-xs text-slate-400 hover:text-blue-400 transition-all font-bold uppercase tracking-[0.2em] group"
          >
            <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-blue-500/10 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </div>
            <span className="hidden sm:inline">shemasaxon80@gmail.com</span>
          </a>

          <div className="w-px h-8 bg-slate-800"></div>

          <a 
            href={instagramLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-3 text-xs text-slate-400 hover:text-pink-400 transition-all font-bold uppercase tracking-[0.2em] group"
          >
            <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-pink-500/10 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </div>
            <span className="hidden sm:inline">@saxon_2305</span>
          </a>

          <div className="w-px h-8 bg-slate-800"></div>

          <a 
            href={linkedinLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-3 text-xs text-slate-400 hover:text-blue-500 transition-all font-bold uppercase tracking-[0.2em] group"
          >
            <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-blue-600/10 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
            </div>
            <span className="hidden sm:inline">Shema Saxon</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
