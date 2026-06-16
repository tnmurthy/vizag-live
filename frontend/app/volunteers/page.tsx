'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Heart, Search } from 'lucide-react';

type Drive = {
  title: string;
  ngo: string;
  category: string;
  date: string;
};

const MOCK_DRIVES: Drive[] = [
  { title: 'Tree Plantation Drive', ngo: 'Green Vizag Foundation', category: 'Environment', date: 'June 14, 2026' },
  { title: 'Weekend Teaching Volunteer', ngo: 'Vizag Youth Council', category: 'Education', date: 'Ongoing' },
];

export default function VolunteersPage() {
  const [drives] = useState<Drive[]>(MOCK_DRIVES);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
          <Heart size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Volunteer</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Connect with NGO & Civic Initiatives</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-sm font-black uppercase tracking-wider">Active Volunteer Drives</h2>
          <div className="space-y-4">
            {drives.map((d, idx) => (
              <CivicCard key={idx} className="p-6 flex justify-between items-center">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 rounded text-[9px] font-black uppercase tracking-wider">{d.category}</span>
                  <h3 className="font-black text-slate-900 dark:text-white text-base mt-2">{d.title}</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{d.ngo} · {d.date}</p>
                </div>
                <button className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-black uppercase tracking-wider">
                  Register
                </button>
              </CivicCard>
            ))}
          </div>
        </div>

        <CivicCard className="p-6 h-fit space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider">Register as Volunteer</h2>
          <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
            <input type="text" placeholder="Full Name" className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent" />
            <input type="email" placeholder="Email Address" className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent" />
            <input type="text" placeholder="Skills (e.g. teaching, gardening)" className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent" />
            <button className="w-full py-2 bg-rose-600 text-white rounded-lg text-xs font-black uppercase tracking-wider">Submit Signup</button>
          </form>
        </CivicCard>
      </div>
    </div>
  );
}
