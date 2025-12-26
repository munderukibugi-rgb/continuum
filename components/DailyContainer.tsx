
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { User, DailyEntry } from '../types';
import { dbService } from '../services/dbService';
import { PHASE_ORIENTATION, PROMPTS, SHADOW_QUESTIONS, GLIMMER_PROMPT, BODY_SCAN_PROMPT, ETHOS_POINTERS, SYMBOL_PROMPT, HYGIENE_CUES } from '../constants';
import { generateTTS, playAudio, connectTranscriber, createAudioBlob, generateGroundingImage } from '../services/geminiService';
import { ambientAudio } from '../services/audioService';

interface DailyContainerProps {
  user: User;
}

const DailyContainer: React.FC<DailyContainerProps> = ({ user }) => {
  const today = new Date().toISOString().split('T')[0];
  const [entry, setEntry] = useState<DailyEntry | null>(dbService.getEntryByDate(today) || null);
  
  const [journalText, setJournalText] = useState(entry?.journal_text || '');
  const [shadowNote, setShadowNote] = useState(entry?.shadow_note || '');
  const [glimmerNote, setGlimmerNote] = useState(entry?.glimmer_note || '');
  const [bodyScanNote, setBodyScanNote] = useState(entry?.body_scan_note || '');
  const [dailySymbol, setDailySymbol] = useState(entry?.daily_symbol || '');
  const [didMicrodose, setDidMicrodose] = useState(entry?.did_microdose || false);
  const [hygieneCompleted, setHygieneCompleted] = useState<string[]>(entry?.hygiene_completed || []);
  const [groundingImage, setGroundingImage] = useState(entry?.grounding_image_url || '');
  
  const [isSaved, setIsSaved] = useState(!!entry);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [isAmbientOn, setIsAmbientOn] = useState(ambientAudio.getStatus());
  const [quotaError, setQuotaError] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);

  const getShuffledIndex = (length: number, offset: number = 0) => {
    const d = new Date();
    const sessionKey = window.performance?.now() || Date.now();
    const seed = (d.getDate() * 127) + (d.getHours() * 31) + (offset * 7) + (sessionKey % 1000);
    return Math.floor(Math.abs(Math.sin(seed) * 10000)) % length;
  };

  const phasePrompt = useMemo(() => {
    if (entry?.prompt) return entry.prompt;
    const prompts = PROMPTS[user.current_phase];
    return prompts[getShuffledIndex(prompts.length, 1)];
  }, [user.current_phase, entry]);

  const shadowQuestion = useMemo(() => {
    return SHADOW_QUESTIONS[getShuffledIndex(SHADOW_QUESTIONS.length, 2)];
  }, []);

  const currentEthos = useMemo(() => {
    return ETHOS_POINTERS[getShuffledIndex(ETHOS_POINTERS.length, 3)];
  }, []);

  const hygieneCue = useMemo(() => {
    return HYGIENE_CUES[getShuffledIndex(HYGIENE_CUES.length, 4)];
  }, []);
  
  useEffect(() => {
    if (!groundingImage && !imageLoading && !isSaved) {
      handleGenerateImage();
    }
  }, [phasePrompt]);

  const toggleAmbient = () => {
    ambientAudio.toggle();
    setIsAmbientOn(ambientAudio.getStatus());
  };

  const handleSelectKey = async () => {
    // Access environment-provided aistudio object safely via cast.
    await (window as any).aistudio.openSelectKey();
    window.location.reload();
  };

  const handleGenerateImage = async () => {
    setImageLoading(true);
    setQuotaError(false);
    try {
      const url = await generateGroundingImage(phasePrompt);
      setGroundingImage(url);
    } catch (e: any) {
      if (e.message === "QUOTA_EXHAUSTED") setQuotaError(true);
    } finally {
      setImageLoading(false);
    }
  };

  const handleSave = () => {
    const newEntry: DailyEntry = {
      id: entry?.id || crypto.randomUUID(),
      user_id: user.id,
      date: today,
      phase: user.current_phase,
      prompt: phasePrompt,
      journal_text: journalText,
      shadow_note: shadowNote,
      glimmer_note: glimmerNote,
      body_scan_note: bodyScanNote,
      daily_symbol: dailySymbol,
      did_microdose: didMicrodose,
      hygiene_completed: hygieneCompleted,
      grounding_image_url: groundingImage
    };
    dbService.saveEntry(newEntry);
    setEntry(newEntry);
    setIsSaved(true);
  };

  const handleListen = async (text: string) => {
    if (isSpeaking || !text.trim()) return;
    setIsSpeaking(true);
    setQuotaError(false);
    try {
      const audioData = await generateTTS(text);
      await playAudio(audioData);
    } catch (e: any) {
      if (e.message === "QUOTA_EXHAUSTED") setQuotaError(true);
    } finally {
      setIsSpeaking(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = ctx;

      const sessionPromise = connectTranscriber({
        onTranscription: (text) => {
          setJournalText(prev => (prev ? prev + ' ' + text : text));
          setIsSaved(false);
        },
        onClose: () => setIsRecording(false),
        onError: () => setIsRecording(false)
      });
      sessionRef.current = sessionPromise;

      const source = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = (e) => {
        const blob = createAudioBlob(e.inputBuffer.getChannelData(0));
        sessionPromise.then(s => s.sendRealtimeInput({ media: blob }));
      };
      source.connect(proc);
      proc.connect(ctx.destination);
      setIsRecording(true);
    } catch (err) { console.error(err); }
  };

  const stopRecording = () => {
    sessionRef.current?.then((s: any) => s.close());
    streamRef.current?.getTracks().forEach(t => t.stop());
    audioContextRef.current?.close();
    setIsRecording(false);
  };

  return (
    <div className="space-y-12 pb-12 animate-in fade-in duration-700">
      {quotaError && (
        <section className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-3">
          <p className="text-[11px] text-amber-800 font-bold uppercase tracking-widest">Synthesis Limit Reached</p>
          <p className="text-xs text-amber-700">The collective path is crowded. To ensure your synthesis flows without interruption, please select your own API key.</p>
          <button 
            onClick={handleSelectKey}
            className="px-4 py-2 bg-amber-800 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest"
          >
            Update API Key
          </button>
        </section>
      )}

      <section className="space-y-6">
        {imageLoading ? (
          <div className="aspect-square w-full bg-stone-100 animate-pulse rounded-2xl flex items-center justify-center">
             <span className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Evoking Grounding Image...</span>
          </div>
        ) : groundingImage && (
          <div className="relative group">
            <img src={groundingImage} alt="Grounding" className="w-full aspect-square object-cover rounded-3xl shadow-lg border border-stone-100 transition-all duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl flex items-end p-6">
               <p className="text-white/80 text-[10px] uppercase tracking-widest font-bold">Visual Anchor: {phasePrompt}</p>
            </div>
            
            <button 
              onClick={toggleAmbient}
              className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md border transition-all ${isAmbientOn ? 'bg-stone-800/80 border-stone-600 text-white' : 'bg-white/60 border-stone-200 text-stone-500 hover:bg-white/80'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M12 9v6"/><path d="M15 12H9"/></svg>
            </button>
          </div>
        )}
        <div className="text-center px-4 space-y-2">
          <p className="serif italic text-xl text-stone-700 leading-relaxed">
            "{PHASE_ORIENTATION[user.current_phase]}"
          </p>
          {user.core_intention && (
            <p className="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">
              Anchor: {user.core_intention}
            </p>
          )}
        </div>
      </section>

      {/* Somatic Scan */}
      <section className="space-y-4 px-2">
        <label className="text-[10px] uppercase tracking-widest text-stone-400 font-bold block">Somatic Body Scan</label>
        <p className="text-stone-600 text-sm italic font-medium">{BODY_SCAN_PROMPT}</p>
        <input 
          type="text" 
          value={bodyScanNote} 
          onChange={(e) => { setBodyScanNote(e.target.value); setIsSaved(false); }} 
          placeholder="Tightness, heat, buzzing, numbness..." 
          className="w-full bg-transparent border-b border-stone-200 focus:border-stone-800 focus:outline-none py-2 text-stone-700 transition-all" 
        />
      </section>

      {/* Ethos Pointer */}
      <section className="p-6 bg-stone-100/50 rounded-2xl border border-stone-100 space-y-2 mx-2">
        <div className="flex items-center gap-2">
           <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
           <span className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">{currentEthos.title}</span>
        </div>
        <p className="text-stone-600 text-xs italic leading-relaxed">{currentEthos.text}</p>
      </section>

      {/* Reflection */}
      <section className="space-y-6 px-2">
        <div className="flex justify-between items-center">
          <label className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Primary Reflection</label>
          <div className="flex gap-3">
            <button onClick={() => handleListen(phasePrompt)} className="text-stone-300 hover:text-stone-800 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            </button>
          </div>
        </div>
        <h3 className="serif text-2xl text-stone-800 leading-snug">{phasePrompt}</h3>
        <textarea 
          value={journalText} 
          onChange={(e) => { setJournalText(e.target.value); setIsSaved(false); }} 
          placeholder="Allow the fragments to land..." 
          className="w-full h-56 bg-white p-6 rounded-2xl border border-stone-100 focus:border-stone-300 focus:outline-none resize-none text-stone-700 leading-relaxed shadow-sm transition-all" 
        />
        <button 
          onClick={isRecording ? stopRecording : startRecording} 
          className={`w-full py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${isRecording ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-stone-50 text-stone-500 hover:bg-stone-100'}`}
        >
          {isRecording ? 'Capturing Voice...' : 'Speak the Path'}
        </button>
      </section>

      {/* Other Cards */}
      <section className="grid grid-cols-1 gap-10 px-2">
        <div className="space-y-3">
          <label className="text-[10px] uppercase tracking-widest text-stone-400 font-bold block">Shadow Aspect</label>
          <p className="text-stone-600 text-sm italic">{shadowQuestion}</p>
          <input 
            type="text" 
            value={shadowNote} 
            onChange={(e) => { setShadowNote(e.target.value); setIsSaved(false); }} 
            placeholder="Acknowledge the hidden..." 
            className="w-full bg-transparent border-b border-stone-200 focus:border-stone-800 focus:outline-none py-2 text-stone-700" 
          />
        </div>

        <div className="space-y-3">
          <label className="text-[10px] uppercase tracking-widest text-stone-400 font-bold block">Glimmer of Safety</label>
          <p className="text-stone-600 text-sm italic">{GLIMMER_PROMPT}</p>
          <input 
            type="text" 
            value={glimmerNote} 
            onChange={(e) => { setGlimmerNote(e.target.value); setIsSaved(false); }} 
            placeholder="A moment of quiet ease..." 
            className="w-full bg-transparent border-b border-stone-200 focus:border-stone-800 focus:outline-none py-2 text-stone-700" 
          />
        </div>

        <div className="space-y-3">
          <label className="text-[10px] uppercase tracking-widest text-stone-400 font-bold block">Symbol of the Day</label>
          <p className="text-stone-600 text-sm italic font-medium">{SYMBOL_PROMPT}</p>
          <input 
            type="text" 
            value={dailySymbol} 
            onChange={(e) => { setDailySymbol(e.target.value); setIsSaved(false); }} 
            placeholder="The archetypal image is..." 
            className="w-full bg-transparent border-b border-stone-200 focus:border-stone-800 focus:outline-none py-2 text-stone-700 font-medium italic" 
          />
        </div>
      </section>

      {/* Spiritual Hygiene Cue */}
      <section className="px-6 py-8 bg-stone-50/50 rounded-3xl border border-stone-100/50 text-center space-y-3 mx-2">
        <div className="flex flex-col items-center gap-2">
          <span className="text-[9px] uppercase tracking-[0.2em] text-stone-400 font-bold">Spiritual Hygiene</span>
          <div className="h-px w-6 bg-stone-200" />
        </div>
        <p className="serif italic text-sm text-stone-600 leading-relaxed px-4">
          "{hygieneCue}"
        </p>
      </section>

      {/* Commitment */}
      <section className="px-2 pb-12">
        <button 
          onClick={handleSave} 
          disabled={isSaved} 
          className={`w-full py-6 rounded-2xl font-bold uppercase tracking-[0.2em] shadow-md transition-all active:scale-95 ${isSaved ? 'bg-stone-50 text-stone-400' : 'bg-stone-800 text-white hover:bg-stone-900'}`}
        >
          {isSaved ? 'Integration Stored' : 'Commit Today'}
        </button>
      </section>
    </div>
  );
};

export default DailyContainer;
