
import React, { useState, useEffect, useMemo } from 'react';
import { User, Phase } from './types';
import { dbService } from './services/dbService';
import { getPhaseFromDays } from './constants';
import Onboarding from './components/Onboarding';
import DailyContainer from './components/DailyContainer';
import WeeklyReflection from './components/WeeklyReflection';
import Archive from './components/Archive';
import Account from './components/Account';
import MeditationView from './components/MeditationView';

type View = 'daily' | 'weekly' | 'archive' | 'account' | 'meditation' | 'onboarding';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(dbService.getUser());
  const [currentView, setCurrentView] = useState<View>('daily');
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  useEffect(() => {
    const checkApiKey = async () => {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasApiKey(selected);
    };
    checkApiKey();
  }, []);

  useEffect(() => {
    if (user && user.start_date) {
      const start = new Date(user.start_date);
      start.setHours(0, 0, 0, 0);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      
      const diffTime = Math.abs(now.getTime() - start.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      const calculatedPhase = getPhaseFromDays(diffDays);
      if (calculatedPhase !== user.current_phase) {
        const updatedUser = { ...user, current_phase: calculatedPhase };
        setUser(updatedUser);
        dbService.saveUser(updatedUser);
        setDismissedBanner(false); // Reset dismissal on phase change
      }
    }
  }, [user]);

  const handleOnboardingComplete = (newUser: User) => {
    const devUser: User = { ...newUser, paid_status: 'Subscriber' };
    setUser(devUser);
    dbService.saveUser(devUser);
    setCurrentView('daily');
  };

  const handleSelectKey = async () => {
    await (window as any).aistudio.openSelectKey();
    setHasApiKey(true);
  };

  const daysSince = useMemo(() => {
    if (!user) return 0;
    const start = new Date(user.start_date);
    start.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diffTime = Math.abs(now.getTime() - start.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }, [user]);

  const isNearingPhaseEnd = useMemo(() => {
    if (!user || user.current_phase === Phase.Phase5) return false;
    // Phases are 7 days long. Nearing end on day 6 or 7 of the cycle.
    const cycleDay = daysSince % 7;
    return daysSince > 0 && (cycleDay === 6 || cycleDay === 0);
  }, [user, daysSince]);

  if (hasApiKey === false) {
    return (
      <div className="max-w-md mx-auto min-h-screen flex flex-col justify-center items-center p-8 bg-[#fcfbf8] text-center space-y-6">
        <h1 className="serif text-3xl text-stone-800">API Key Required</h1>
        <p className="text-stone-500 text-sm leading-relaxed">
          Continuum requires a dedicated API key for high-quality integration synthesis and guided meditation. 
          Please select a key from a paid GCP project to continue.
        </p>
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
           <p className="text-[10px] text-amber-800 font-bold uppercase tracking-widest">Note for your path</p>
           <p className="text-[11px] text-amber-700 mt-1">
             You can obtain/manage billing at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">ai.google.dev/gemini-api/docs/billing</a>.
           </p>
        </div>
        <button 
          onClick={handleSelectKey}
          className="w-full py-4 bg-stone-800 text-white rounded-xl font-bold uppercase tracking-widest shadow-xl transition-all active:scale-95"
        >
          Select API Key
        </button>
      </div>
    );
  }

  if (!user || !user.has_seen_onboarding) return <Onboarding onComplete={handleOnboardingComplete} />;

  const renderView = () => {
    switch (currentView) {
      case 'daily': return <DailyContainer user={user} />;
      case 'weekly': return <WeeklyReflection user={user} />;
      case 'meditation': return <MeditationView user={user} />;
      case 'archive': return <Archive user={user} />;
      case 'account': return <Account user={user} daysSince={daysSince} onUserUpdate={setUser} />;
      default: return <DailyContainer user={user} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col bg-[#fcfbf8] shadow-sm relative">
      <header className="px-6 py-8 flex justify-between items-center bg-[#fcfbf8]">
        <div>
          <h1 className="serif text-xl font-medium text-stone-800">Continuum</h1>
          <p className="text-xs text-stone-400 tracking-widest uppercase mt-1">Phase {user.current_phase} • Day {daysSince}</p>
        </div>
        <button onClick={() => setCurrentView('account')} className="w-10 h-10 rounded-full bg-stone-50 flex items-center justify-center border border-stone-100">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </button>
      </header>

      {isNearingPhaseEnd && !dismissedBanner && currentView !== 'account' && (
        <div className="mx-6 mb-6 p-4 bg-stone-100/80 backdrop-blur-sm rounded-2xl border border-stone-200 flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Phase Transition Near</p>
            <p className="text-xs text-stone-700 leading-relaxed italic">The energy is shifting. Review your intention today.</p>
          </div>
          <button onClick={() => setDismissedBanner(true)} className="p-2 text-stone-400 hover:text-stone-600">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
      )}

      <main className="flex-1 px-6 pb-28 overflow-y-auto">{renderView()}</main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 backdrop-blur-md border-t border-stone-100 px-4 py-4 flex justify-around items-center z-50">
        <button onClick={() => setCurrentView('daily')} className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'daily' ? 'text-stone-800' : 'text-stone-300'}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
          <span className="text-[9px] font-bold uppercase tracking-widest">Path</span>
        </button>
        <button onClick={() => setCurrentView('meditation')} className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'meditation' ? 'text-stone-800' : 'text-stone-300'}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/></svg>
          <span className="text-[9px] font-bold uppercase tracking-widest">Sit</span>
        </button>
        <button onClick={() => setCurrentView('weekly')} className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'weekly' ? 'text-stone-800' : 'text-stone-300'}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          <span className="text-[9px] font-bold uppercase tracking-widest">Synthesis</span>
        </button>
        <button onClick={() => setCurrentView('archive')} className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'archive' ? 'text-stone-800' : 'text-stone-300'}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
          <span className="text-[9px] font-bold uppercase tracking-widest">Story</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
