
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User } from '../types';
import { generateSegmentAudio, playAudio, generateShadowInquiry, getAudioContext } from '../services/geminiService';
import { PHASE_QUOTES, SOUL_SIT_PROTOCOL } from '../constants';
import { ambientAudio } from '../services/audioService';
import Logo from './Logo';

interface MeditationViewProps {
  user: User;
}

const MeditationView: React.FC<MeditationViewProps> = ({ user }) => {
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBreathExpanding, setIsBreathExpanding] = useState(false);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [shadowInquiry, setShadowInquiry] = useState<string | null>(null);
  const [loadingShadow, setLoadingShadow] = useState(false);
  const [isAmbientOn, setIsAmbientOn] = useState(ambientAudio.getStatus());
  const [quotaError, setQuotaError] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  
  const audioCache = useRef<Record<number, Uint8Array>>({});
  const timerRef = useRef<any>(null);
  const segmentTimerRef = useRef<any>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const phaseQuote = useMemo(() => {
    const quotes = PHASE_QUOTES[user.current_phase] || [];
    // Deterministic selection per day
    const daySeed = new Date().toISOString().split('T')[0];
    let hash = 0;
    for (let i = 0; i < daySeed.length; i++) {
      hash = daySeed.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % quotes.length;
    return quotes[index];
  }, [user.current_phase]);

  useEffect(() => {
    let breathInterval: any;
    if (isPlaying) {
      breathInterval = setInterval(() => setIsBreathExpanding(prev => !prev), 5000);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) { handleEndSession(); return 0; }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      clearInterval(breathInterval);
      clearInterval(timerRef.current);
      clearTimeout(segmentTimerRef.current);
    };
  }, [isPlaying]);

  const toggleAmbient = () => {
    ambientAudio.toggle();
    setIsAmbientOn(ambientAudio.getStatus());
  };

  const handleSelectKey = async () => {
    await (window as any).aistudio.openSelectKey();
    window.location.reload();
  };

  const handleStart = async () => {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (e) {
        console.error("AudioContext resume failed", e);
      }
    }

    setLoading(true);
    audioCache.current = {};
    setCurrentSegmentIndex(0);
    setQuotaError(false);
    
    try {
      if (!isAmbientOn) { ambientAudio.start(); setIsAmbientOn(true); }
      
      // Request first segment
      const firstText = SOUL_SIT_PROTOCOL[0].template + (shadowInquiry ? ` Today we integrate: ${shadowInquiry}` : "");
      const firstAudio = await generateSegmentAudio(firstText);
      audioCache.current[0] = firstAudio;
      
      setLoading(false);
      setIsPlaying(true);
      setTimeLeft(600);
      
      // Trigger pre-fetch of second segment while playing first
      prefetch(1);
      
      playSegment(0);
    } catch (e: any) {
      console.error(e);
      setLoading(false);
      if (e.message === "QUOTA_EXHAUSTED") setQuotaError(true);
      else alert(`Initialization failed. Check your connection.`);
    }
  };

  const prefetch = (index: number) => {
    if (index < SOUL_SIT_PROTOCOL.length && !audioCache.current[index]) {
      generateSegmentAudio(SOUL_SIT_PROTOCOL[index].template)
        .then(buf => {
          audioCache.current[index] = buf;
          // Recursively prefetch next
          if (index + 1 < SOUL_SIT_PROTOCOL.length) prefetch(index + 1);
        })
        .catch(e => console.error("Prefetch error", e));
    }
  };

  const playSegment = async (index: number) => {
    if (index >= SOUL_SIT_PROTOCOL.length) { 
      handleEndSession(); 
      return; 
    }
    
    setCurrentSegmentIndex(index);

    let audio = audioCache.current[index];
    if (!audio) {
      // If not prefetched yet, fetch now
      try {
        audio = await generateSegmentAudio(SOUL_SIT_PROTOCOL[index].template);
        audioCache.current[index] = audio;
      } catch (e) {
        console.error("Audio generation failed for segment", index, e);
        handleEndSession();
        return;
      }
    }

    await playAudio(audio);
    
    segmentTimerRef.current = setTimeout(() => {
      playSegment(index + 1);
    }, SOUL_SIT_PROTOCOL[index].duration * 1000);
  };

  const handleEndSession = () => {
    setIsPlaying(false);
    clearTimeout(segmentTimerRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const loadShadowInquiry = async () => {
    setLoadingShadow(true);
    setQuotaError(false);
    try {
      const inquiry = await generateShadowInquiry(user);
      setShadowInquiry(inquiry);
    } catch (e: any) {
       if (e.message === "QUOTA_EXHAUSTED") setQuotaError(true);
    } finally {
      setLoadingShadow(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-[85vh] space-y-8 animate-in fade-in duration-1000 px-4 pb-24 overflow-y-auto">
      {quotaError && (
        <section className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-3 w-full">
          <p className="text-[11px] text-amber-800 font-bold uppercase tracking-widest text-center">API Limit Reached</p>
          <button onClick={handleSelectKey} className="w-full py-2 bg-amber-800 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest">Update Key</button>
        </section>
      )}

      {!isPlaying && (
        <section className="w-full bg-stone-50/80 p-8 rounded-3xl border border-stone-100 text-center space-y-6 relative shadow-sm">
          <div className="space-y-2">
            <span className="text-[9px] uppercase tracking-[0.3em] text-stone-400 font-bold">Orientation</span>
            <p className="serif italic text-stone-700 text-lg leading-relaxed">"{phaseQuote}"</p>
          </div>
          
          <div className="h-px bg-stone-100 w-12 mx-auto" />
          
          <div className="space-y-3">
             <div className="flex justify-between items-center px-1">
                <label className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Focal Shadow Inquiry</label>
                <button onClick={loadShadowInquiry} disabled={loadingShadow} className="text-[9px] font-bold text-stone-500 uppercase hover:text-stone-800 transition-colors">
                  {loadingShadow ? 'Evoking...' : shadowInquiry ? 'New Question' : 'Include Inquiry'}
                </button>
             </div>
             <div className={`p-6 rounded-2xl border transition-all ${shadowInquiry ? 'bg-stone-800 text-stone-200 border-stone-700' : 'bg-stone-100/50 border-dashed border-stone-200 text-stone-400'}`}>
                <p className="serif italic text-sm leading-relaxed text-center">
                  {shadowInquiry || "Select an inquiry to anchor your sit."}
                </p>
             </div>
          </div>

          <button onClick={toggleAmbient} className={`absolute -bottom-5 right-8 p-3 rounded-full backdrop-blur-md border transition-all z-10 ${isAmbientOn ? 'bg-stone-800 text-white border-stone-700 shadow-lg' : 'bg-white border-stone-200 text-stone-400 shadow-sm'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/></svg>
          </button>
        </section>
      )}

      <div className="relative py-8 w-full flex justify-center">
        {isPlaying ? (
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="absolute w-full h-full -rotate-90">
              <circle cx="128" cy="128" r="120" stroke="currentColor" strokeWidth="2" fill="transparent" className="text-stone-100" />
              <circle cx="128" cy="128" r="120" stroke="currentColor" strokeWidth="2" fill="transparent" strokeDasharray={754} strokeDashoffset={754 * (1 - timeLeft / 600)} className="text-stone-800 transition-all duration-1000 ease-linear" />
            </svg>
            <div className="text-center z-10">
              <span className="text-4xl font-light text-stone-800 tabular-nums">
                {Math.floor(timeLeft/60)}:{ (timeLeft%60).toString().padStart(2, '0') }
              </span>
              <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mt-2">{SOUL_SIT_PROTOCOL[currentSegmentIndex].label}</p>
            </div>
            <div className={`absolute w-full h-full rounded-full border border-stone-200 transition-all duration-[5000ms] ease-in-out ${isBreathExpanding ? 'scale-110 opacity-30' : 'scale-95 opacity-5'}`} />
          </div>
        ) : (
          <div className="relative w-48 h-48">
             <Logo className={`w-full h-full transition-opacity duration-500 ${loading ? 'opacity-30 blur-sm' : ''}`} animate={loading} />
             {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 border-2 border-stone-800/20 border-t-stone-800 rounded-full animate-spin" />
                  <span className="text-[9px] uppercase tracking-widest text-stone-500 font-bold">Evoking Guidance</span>
                </div>
             )}
          </div>
        )}
      </div>

      <div className="w-full text-center space-y-8">
        {isPlaying ? (
          <div className="space-y-8 px-4">
             <p className="serif italic text-stone-600 text-lg leading-relaxed animate-in fade-in duration-1000">
               "{SOUL_SIT_PROTOCOL[currentSegmentIndex].template}"
             </p>
             <button onClick={handleEndSession} className="text-[10px] font-bold uppercase tracking-widest text-stone-300 hover:text-red-500 transition-colors py-4">
               End Session
             </button>
          </div>
        ) : !loading && (
          <div className="space-y-8 w-full">
            <div className="space-y-1">
              <h3 className="serif text-2xl text-stone-800">The Soul Sit</h3>
              <p className="text-stone-400 text-xs italic">Setup • Box Breath • Questions • Aham • Intentions</p>
            </div>
            
            <button 
              onClick={handleStart} 
              className="w-full py-6 bg-stone-800 text-white rounded-2xl text-xs font-bold uppercase tracking-[0.2em] shadow-xl hover:bg-stone-900 transition-all active:scale-95 flex items-center justify-center gap-4"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
              Begin Sit
            </button>
            
            <div className="pt-4 opacity-40">
               <p className="text-[9px] uppercase tracking-widest text-stone-400 font-bold">Somatic Protocol</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MeditationView;
