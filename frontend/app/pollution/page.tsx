'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { ShieldAlert, Search } from 'lucide-react';

type Violation = { company: string; violation: string; date: string; fine: number; status: string };

const MOCK_VIOLATIONS: Violation[] = [
  { company: 'Vizag Port Dredging Corp', violation: 'Excess particulate discharge during coal loading', date: 'June 02, 2026', fine: 150000, status: 'Fine Issued' },
  { company: 'Andhra Chemical Works', violation: 'Industrial effluent discharge in storm water canal', date: 'May 28, 2026', fine: 500000, status: 'Closed / Rectified' },
];

export default function PollutionPage() {
  const [violations] = useState<Violation[]>(MOCK_VIOLATIONS);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
          <ShieldAlert size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Pollution Watch</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">TSPCB / GVMC Environmental Violations Tracker</p>
        </div>
      </header>

      <div className="space-y-6">
        <h2 className="text-sm font-black uppercase tracking-wider">Reported Industrial Violations</h2>
        <div className="space-y-4">
          {violations.map((v, idx) => (
            <CivicCard key={idx} className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${v.status.includes('Fine') ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>{v.status}</span>
                  <h3 className="font-black text-slate-900 dark:text-white text-base mt-2">{v.company}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{v.violation}</p>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Penalty Amount</span>
                  <p className="text-base font-black text-rose-600 mt-0.5">₹{v.fine.toLocaleString()}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">{v.date}</p>
                </div>
              </div>
            </CivicCard>
          ))}
        </div>
      </div>
    </div>
  );
}
