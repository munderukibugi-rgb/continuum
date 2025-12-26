
import React, { useState, useEffect } from 'react';
import { User, DailyEntry, WeeklySummary } from '../types';
import { dbService } from '../services/dbService';
import { generateWeeklySummary } from '../services/geminiService';

interface WeeklyReflectionProps {
  user: User;
}

const WeeklyReflection: React.FC<WeeklyReflectionProps> = ({ user }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summaries, setSummaries] = useState<WeeklySummary[]>(dbService.getSummaries());
  
  const entries = dbService.getEntries();
  const last7Days = entries.slice(-7);
  const hasEnoughEntries = last7Days.length >= 3; // Allowing reflection if at least 3 entries exist for demo
  const isPaid = user.paid_status !== 'Free';

  const handleGenerate = async () => {
    if (!isPaid) return;
    setLoading(true);
    setError(null);
    try {
      const summaryText = await generateWeeklySummary(last7Days);
      const newSummary: WeeklySummary = {
        id: crypto.randomUUID(),
        user_id: user.id,
        date_range: `${new Date(last7Days[0].date).toLocaleDateString()} - ${new Date().toLocaleDateString()}`,
        summary_text: summaryText,
        created_at: new Date().toISOString(),
      };
      dbService.saveSummary(newSummary);
      setSummaries(prev => [...prev, newSummary]);
    } catch (err) {
      setError("Reflection could not be generated. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (!isPaid) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center text-stone-400 mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1v22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </div>
        <div className="space-y-2">
          <h2 className="serif text-2xl text-stone-800">Deeper Clarity.</h2>
          <p className="text-stone-500 max-w-[280px] mx-auto">
            Weekly AI summaries synthesize your reflections into regulation signals and meaning themes.
          </p>
        </div>
        <button className="w-full py-4 bg-stone-800 text-white rounded-xl font-medium tracking-wide">
          Upgrade to Reflect
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-12 animate-in fade-in duration-500">
      <header className="space-y-2">
        <h2 className="serif text-3xl text-stone-800">Weekly Reflection</h2>
        <p className="text-stone-500 text-sm">Synthetic insights from your last seven days.</p>
      </header>

      {summaries.length === 0 && !loading && (
        <div className="p-8 border border-stone-100 rounded-2xl bg-stone-50/50 text-center space-y-6">
          <p className="text-stone-600 leading-relaxed">
            You have {last7Days.length} entries stored. <br />
            Ready for your first synthesis?
          </p>
          <button
            onClick={handleGenerate}
            disabled={!hasEnoughEntries}
            className={`px-8 py-3 rounded-xl font-medium transition-all ${
              hasEnoughEntries 
              ? 'bg-stone-800 text-white hover:bg-stone-900' 
              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
            }`}
          >
            Generate Synthesis
          </button>
          {!hasEnoughEntries && (
            <p className="text-[10px] text-stone-400 uppercase tracking-widest">Need at least 3 entries to begin</p>
          )}
        </div>
      )}

      {loading && (
        <div className="p-12 text-center space-y-6 animate-pulse">
          <div className="w-12 h-12 border-2 border-stone-200 border-t-stone-800 rounded-full animate-spin mx-auto"></div>
          <p className="serif italic text-stone-500">Synthesizing fragments...</p>
        </div>
      )}

      {error && <p className="text-red-500 text-center text-sm">{error}</p>}

      <div className="space-y-12">
        {summaries.slice().reverse().map((summary) => (
          <article key={summary.id} className="space-y-6 animate-in slide-in-from-bottom-2 duration-700">
            <div className="flex justify-between items-end border-b border-stone-100 pb-2">
              <span className="text-xs uppercase tracking-widest text-stone-400 font-semibold">{summary.date_range}</span>
            </div>
            <div className="prose prose-stone max-w-none whitespace-pre-wrap text-stone-700 leading-relaxed font-light">
              {summary.summary_text}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default WeeklyReflection;
