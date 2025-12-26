
import React, { useState } from 'react';
import { User, DailyEntry } from '../types';
import { dbService } from '../services/dbService';
import { generateTTS, playAudio } from '../services/geminiService';

interface ArchiveProps {
  user: User;
}

const Archive: React.FC<ArchiveProps> = ({ user }) => {
  const entries = dbService.getEntries().slice().reverse();
  const isPaid = user.paid_status !== 'Free';
  const [selectedEntry, setSelectedEntry] = useState<DailyEntry | null>(null);

  if (!isPaid) {
    return (
      <div className="space-y-8 flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center text-stone-400 mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
        </div>
        <h2 className="serif text-2xl text-stone-800">Archive Restricted.</h2>
        <p className="text-stone-500 max-w-[280px] mx-auto text-sm italic">Unlock to see your visual story.</p>
      </div>
    );
  }

  if (selectedEntry) {
    return (
      <div className="space-y-10 pb-12 animate-in fade-in duration-300">
        <button onClick={() => setSelectedEntry(null)} className="text-stone-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6"/></svg> Back
        </button>
        <header className="space-y-1">
          <p className="text-xs uppercase tracking-widest text-stone-400 font-bold">{selectedEntry.date} • Phase {selectedEntry.phase}</p>
          <h2 className="serif text-2xl text-stone-800">{selectedEntry.prompt}</h2>
        </header>
        {selectedEntry.grounding_image_url && <img src={selectedEntry.grounding_image_url} className="w-full rounded-3xl shadow-sm grayscale-[30%]" />}
        <div className="text-stone-700 font-light leading-relaxed whitespace-pre-wrap">{selectedEntry.journal_text}</div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <header className="space-y-1">
        <h2 className="serif text-3xl text-stone-800">The Story</h2>
        <p className="text-stone-500 text-sm italic">Visualizing the path of reorganization.</p>
      </header>
      <div className="grid grid-cols-2 gap-4">
        {entries.map(entry => (
          <button key={entry.id} onClick={() => setSelectedEntry(entry)} className="text-left space-y-2 group">
             {entry.grounding_image_url ? (
               <img src={entry.grounding_image_url} className="w-full aspect-square object-cover rounded-2xl group-hover:scale-[1.02] transition-transform grayscale-[20%]" />
             ) : (
               <div className="w-full aspect-square bg-stone-100 rounded-2xl" />
             )}
             <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Archive;
