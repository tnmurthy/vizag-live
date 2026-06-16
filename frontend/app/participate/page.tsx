'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Vote, ShieldAlert } from 'lucide-react';

export default function ParticipatePage() {
  const [allocation, setAllocation] = useState<Record<string, number>>({
    parks: 30,
    roads: 40,
    water: 30,
  });

  const handleSliderChange = (key: string, val: number) => {
    setAllocation((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
          <Vote size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Participate</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Participatory Budgeting & Citizen Polls</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CivicCard className="p-6 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider">Ward Fund Allocation</h2>
          <p className="text-xs text-slate-500 leading-normal">Drag the sliders to propose how the ₹50 Lakh Ward Development Fund should be divided.</p>
          <div className="space-y-4 pt-2">
            {Object.entries(allocation).map(([key, val]) => (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-slate-600 dark:text-slate-400">{key}</span>
                  <span>{val}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={val}
                  onChange={(e) => handleSliderChange(key, Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}
          </div>
          <button className="w-full py-2 bg-rose-600 text-white rounded-lg text-xs font-black uppercase tracking-wider mt-4">
            Submit Proposal
          </button>
        </CivicCard>

        <CivicCard className="p-6 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider">Active Poll</h2>
          <div className="p-4 bg-slate-50 dark:bg-slate-950/20 rounded-xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Should beach road be closed to cars on weekends from 5 PM to 10 PM?
            </p>
            <div className="space-y-2 pt-2">
              <button className="w-full py-2 bg-white dark:bg-slate-900 border hover:bg-slate-50 text-xs font-black uppercase tracking-wider rounded-lg">Yes</button>
              <button className="w-full py-2 bg-white dark:bg-slate-900 border hover:bg-slate-50 text-xs font-black uppercase tracking-wider rounded-lg">No</button>
            </div>
          </div>
        </CivicCard>
      </div>
    </div>
  );
}
