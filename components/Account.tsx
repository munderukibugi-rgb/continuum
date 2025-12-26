
import React, { useState } from 'react';
import { User } from '../types';
import { dbService } from '../services/dbService';
import { stripeService } from '../services/stripeService';

interface AccountProps {
  user: User;
  daysSince: number;
  onUserUpdate: (user: User) => void;
}

const Account: React.FC<AccountProps> = ({ user, daysSince, onUserUpdate }) => {
  const [newVettedEar, setNewVettedEar] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const handleReset = () => {
    if (window.confirm("This will clear all entries. This action cannot be undone.")) {
      dbService.reset();
      window.location.reload();
    }
  };

  const handleTogglePaid = () => {
    const newStatus = user.paid_status === 'Free' ? 'Subscriber' : 'Free';
    const updated = { ...user, paid_status: newStatus };
    dbService.saveUser(updated);
    onUserUpdate(updated);
  };

  const handleUpgrade = async (status: User['paid_status']) => {
    setIsProcessingPayment(true);
    try {
      await stripeService.checkout(status, user.email);
      const updated = { ...user, paid_status: status };
      dbService.saveUser(updated);
      onUserUpdate(updated);
    } catch (e) {
      alert("Payment redirect failed.");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const addVettedEar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVettedEar.trim()) return;
    const updated = { ...user, support_circle: [...(user.support_circle || []), newVettedEar] };
    dbService.saveUser(updated);
    onUserUpdate(updated);
    setNewVettedEar('');
  };

  const statusLabel = user.experience_detail 
    ? `${user.experience_type}: ${user.experience_detail}`
    : user.experience_type;

  return (
    <div className="space-y-10 animate-in slide-in-from-right-4 duration-500 pb-20">
      <header className="space-y-1">
        <h2 className="serif text-3xl text-stone-800">The Context</h2>
        <p className="text-stone-400 text-[10px] uppercase tracking-widest font-bold">Integration Sovereignty</p>
      </header>

      {/* Path Stats */}
      <section className="space-y-6">
        <div className="p-8 rounded-3xl bg-stone-100/50 space-y-5 border border-stone-100">
          <div className="flex justify-between items-start gap-4">
            <span className="text-stone-400 text-[10px] uppercase tracking-widest font-bold">Catalyst</span>
            <span className="text-stone-800 text-sm font-medium text-right">{statusLabel}</span>
          </div>
          <div className="flex justify-between items-start gap-4">
            <span className="text-stone-400 text-[10px] uppercase tracking-widest font-bold">Intention</span>
            <span className="text-stone-700 text-sm font-medium italic text-right leading-relaxed">"{user.core_intention}"</span>
          </div>
          <div className="h-px bg-stone-200" />
          <div className="flex justify-between">
            <span className="text-stone-400 text-[10px] uppercase tracking-widest font-bold">Progress</span>
            <span className="text-stone-800 text-sm font-bold">Phase {user.current_phase}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
             <span className="text-stone-400 text-[10px] uppercase tracking-widest font-bold">Access</span>
             <span className={`text-[9px] px-3 py-1 rounded-full font-bold uppercase tracking-[0.1em] ${user.paid_status === 'Free' ? 'bg-stone-200 text-stone-500' : 'bg-emerald-800 text-white'}`}>
              {user.paid_status}
            </span>
          </div>
        </div>
      </section>

      {/* Dev Mode Toggle */}
      <section className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex justify-between items-center">
        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">Preview Mode</span>
        <button onClick={handleTogglePaid} className="px-4 py-1.5 bg-amber-200 text-amber-800 rounded-lg text-[9px] font-bold uppercase tracking-widest">
          Toggle Paid Interface
        </button>
      </section>

      {/* Support Circle */}
      <section className="space-y-6">
        <div className="space-y-2">
          <h3 className="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">Support Circle (Vetted Ears)</h3>
          <p className="text-xs text-stone-500 italic">Safe people who can hold space without coaching.</p>
        </div>
        <div className="space-y-3">
          {(user.support_circle || []).map((name, i) => (
            <div key={i} className="p-4 bg-white rounded-xl border border-stone-100 text-sm font-medium text-stone-700">{name}</div>
          ))}
          <form onSubmit={addVettedEar} className="flex gap-2">
            <input type="text" value={newVettedEar} onChange={(e) => setNewVettedEar(e.target.value)} placeholder="Add name..." className="flex-1 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none" />
            <button type="submit" className="px-6 py-3 bg-stone-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest">Add</button>
          </form>
        </div>
      </section>

      <section className="pt-12">
        <button onClick={handleReset} className="text-stone-300 hover:text-red-400 transition-colors text-[10px] font-bold uppercase tracking-[0.2em] w-full text-center">
          Reset Continuum Path
        </button>
      </section>
    </div>
  );
};

export default Account;
