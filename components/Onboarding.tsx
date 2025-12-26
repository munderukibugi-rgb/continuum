
import React, { useState } from 'react';
import { User, ExperienceType, Phase } from '../types';
import { getPhaseFromDays } from '../constants';
import Logo from './Logo';

interface OnboardingProps {
  onComplete: (user: User) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [experience, setExperience] = useState<ExperienceType | ''>('');
  const [experienceDetail, setExperienceDetail] = useState('');
  const [intention, setIntention] = useState('');
  const [daysSince, setDaysSince] = useState<number>(0);
  const [isMicrodosing, setIsMicrodosing] = useState(false);

  const EXPERIENCE_OPTIONS: ExperienceType[] = [
    'Iboga', 
    'Ibogaine', 
    'Peyote', 
    'San Pedro (Wachuma)', 
    'LSD', 
    'MDMA', 
    'Ketamine', 
    'Other Plant Medicine', 
    'Guided Retreat', 
    'Breathwork', 
    'Spiritual Awakening', 
    'Life Transition'
  ];

  const needsDetail = experience === 'Other Plant Medicine' || experience === 'Guided Retreat';

  const canSubmitStep2 = experience && (!needsDetail || experienceDetail.trim() !== '');
  const canSubmitStep3 = intention.trim() !== '';

  const handleSubmit = () => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysSince);
    const newUser: User = {
      id: crypto.randomUUID(),
      email: 'user@example.com',
      experience_type: experience as ExperienceType,
      experience_detail: needsDetail ? experienceDetail : undefined,
      core_intention: intention,
      start_date: startDate.toISOString(),
      current_phase: getPhaseFromDays(daysSince),
      paid_status: 'Free',
      has_seen_onboarding: true,
      is_microdosing: isMicrodosing,
      support_circle: []
    };
    onComplete(newUser);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col justify-center px-8 bg-[#fcfbf8] py-12">
      {step === 1 && (
        <div className="space-y-8 animate-in fade-in duration-1000 flex flex-col items-center">
          <Logo className="w-56 h-56" animate />
          <div className="text-center space-y-1">
            <h1 className="text-4xl font-light text-stone-800 tracking-[0.15em] uppercase leading-none">Continuum</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">Integration Companion App</p>
          </div>
          <div className="space-y-2 pt-6 border-t border-stone-100 text-center max-w-[280px]">
             <p className="text-[11px] text-stone-500 leading-relaxed font-medium uppercase tracking-wider">It does not teach. It does not coach. It does not fix.</p>
             <p className="text-[11px] text-stone-400 leading-relaxed italic">It stays with you while life reorganizes.</p>
          </div>
          <button onClick={() => setStep(2)} className="w-full py-4 bg-stone-800 text-white rounded-xl font-medium tracking-wide shadow-sm hover:shadow-md transition-all active:scale-95 mt-4">Enter The Path</button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-8">
            <h2 className="serif text-2xl font-medium text-stone-800">The Context</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <label className="block text-xs uppercase tracking-widest text-stone-400 font-semibold">Primary Catalyst</label>
                {experience === 'Life Transition' && (
                   <span className="text-[9px] text-stone-400 italic">Grief, identity shifts, etc.</span>
                )}
              </div>
              <select value={experience} onChange={(e) => setExperience(e.target.value as ExperienceType)} className="w-full py-4 px-6 rounded-xl border border-stone-200 bg-white focus:border-stone-800 focus:outline-none transition-all appearance-none cursor-pointer">
                <option value="" disabled>Select the nature of your experience...</option>
                {EXPERIENCE_OPTIONS.map(t => (
                  <option key={t} value={t}>
                    {t === 'Life Transition' ? 'Life Transition (grief etc)' : t}
                  </option>
                ))}
              </select>
            </div>

            {needsDetail && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-xs uppercase tracking-widest text-stone-400 font-semibold">
                  {experience === 'Guided Retreat' ? 'Which medicine or tradition was involved?' : 'Please specify the catalyst'}
                </label>
                <input 
                  type="text" 
                  value={experienceDetail} 
                  onChange={(e) => setExperienceDetail(e.target.value)} 
                  placeholder={experience === 'Guided Retreat' ? "e.g. Ayahuasca Ceremony" : "State the catalyst..."} 
                  className="w-full py-4 px-6 rounded-xl border border-stone-200 focus:border-stone-800 focus:outline-none transition-all" 
                />
              </div>
            )}

            <div className="space-y-4">
              <label className="block text-xs uppercase tracking-widest text-stone-400 font-semibold">Days Since Completion</label>
              <input type="number" value={daysSince} onChange={(e) => setDaysSince(parseInt(e.target.value) || 0)} className="w-full py-4 px-6 rounded-xl border border-stone-200 focus:border-stone-800 focus:outline-none transition-all" />
            </div>

            <div className="flex items-center justify-between p-4 bg-stone-50 rounded-xl">
              <div className="space-y-0.5">
                <span className="text-sm font-medium text-stone-700">Microdosing Support?</span>
                <p className="text-[10px] text-stone-400 uppercase tracking-widest">Optional tracking</p>
              </div>
              <button onClick={() => setIsMicrodosing(!isMicrodosing)} className={`w-12 h-6 rounded-full transition-colors relative ${isMicrodosing ? 'bg-stone-800' : 'bg-stone-200'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${isMicrodosing ? 'translate-x-7' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
          <button onClick={() => setStep(3)} disabled={!canSubmitStep2} className="w-full py-4 bg-stone-800 text-white rounded-xl disabled:opacity-50 transition-all active:scale-95 shadow-sm">Next</button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-8">
            <h2 className="serif text-2xl font-medium text-stone-800">The North Star</h2>
            <div className="space-y-4">
              <label className="block text-xs uppercase tracking-widest text-stone-400 font-semibold">What is your core intention?</label>
              <textarea 
                value={intention} 
                onChange={(e) => setIntention(e.target.value)} 
                placeholder="e.g. To find peace in the transition."
                className="w-full h-32 py-4 px-6 rounded-xl border border-stone-200 bg-white focus:border-stone-800 focus:outline-none transition-all resize-none leading-relaxed" 
              />
              <p className="text-[10px] text-stone-400 italic leading-relaxed">This intention is your anchor as you navigate this process.</p>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <button onClick={handleSubmit} disabled={!canSubmitStep3} className="w-full py-4 bg-stone-800 text-white rounded-xl disabled:opacity-50 transition-all active:scale-95 shadow-sm">Begin Path</button>
            <button onClick={() => setStep(2)} className="w-full py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 hover:text-stone-600 transition-colors">Go Back</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Onboarding;
