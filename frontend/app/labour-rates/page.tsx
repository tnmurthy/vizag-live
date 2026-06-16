'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { BadgeCheck, Info } from 'lucide-react';

type LabourRate = { category: string; daily: number; weekly: number; type: 'skilled' | 'unskilled' };

const MOCK_RATES: LabourRate[] = [
  { category: 'Mason', daily: 750, weekly: 4500, type: 'skilled' },
  { category: 'Carpenter', daily: 800, weekly: 4800, type: 'skilled' },
  { category: 'Electrician', daily: 700, weekly: 4200, type: 'skilled' },
  { category: 'General Helper', daily: 450, weekly: 2700, type: 'unskilled' },
  { category: 'Construction Loader', daily: 500, weekly: 3000, type: 'unskilled' },
];

export default function LabourRatesPage() {
  const [filter, setFilter] = useState<'all' | 'skilled' | 'unskilled'>('all');

  const filtered = MOCK_RATES.filter(r => filter === 'all' || r.type === filter);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-500">
          <BadgeCheck size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Minimum Labour Rates</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">GVMC & Dept of Labour Mandated Wages</p>
        </div>
      </header>

      <div className="flex gap-2">
        {(['all', 'skilled', 'unskilled'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-black text-xs uppercase tracking-wider ${
              filter === f ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <CivicCard className="overflow-hidden">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950/20 border-b border-slate-100 dark:border-slate-800">
              <th className="p-4 text-xs font-black uppercase tracking-wider text-slate-500">Category</th>
              <th className="p-4 text-xs font-black uppercase tracking-wider text-slate-500">Type</th>
              <th className="p-4 text-xs font-black uppercase tracking-wider text-slate-500">Daily Wage</th>
              <th className="p-4 text-xs font-black uppercase tracking-wider text-slate-500">Weekly Wage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300">
            {filtered.map((r, idx) => (
              <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors">
                <td className="p-4 font-black">{r.category}</td>
                <td className="p-4 uppercase text-[10px] tracking-wider text-slate-400">{r.type}</td>
                <td className="p-4 text-slate-900 dark:text-white">₹{r.daily}</td>
                <td className="p-4 text-slate-900 dark:text-white">₹{r.weekly}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CivicCard>

      <div className="p-4 bg-blue-50 dark:bg-blue-950/10 rounded-xl border border-blue-100 dark:border-blue-900/30 flex items-start gap-3">
        <Info className="text-blue-500 shrink-0 mt-0.5" size={16} />
        <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-normal">
          Wages last updated on April 1, 2026 as per notification G.O.Ms.No. 44. Employers paying below these rates are liable for penalties under the Minimum Wages Act.
        </p>
      </div>
    </div>
  );
}
