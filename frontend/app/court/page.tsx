'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Landmark, Search } from 'lucide-react';

type CaseRecord = { caseNo: string; petitioner: string; nextHearing: string; status: string };

const MOCK_CASES: CaseRecord[] = [
  { caseNo: 'WP 12948/2026', petitioner: 'Vizag Citizens Forum', nextHearing: 'June 22, 2026', status: 'Notice Stage' },
  { caseNo: 'OS 432/2025', petitioner: 'G. Rama Rao', nextHearing: 'July 05, 2026', status: 'Hearing' },
];

export default function CourtPage() {
  const [search, setSearch] = useState('');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
          <Landmark size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Court Cases</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Local & Public Interest Litigation Status</p>
        </div>
      </header>

      <CivicCard className="p-4">
        <input
          type="text"
          placeholder="Search by Case No., Petitioner, or Department..."
          className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </CivicCard>

      <div className="space-y-4">
        {MOCK_CASES.map((c, idx) => (
          <CivicCard key={idx} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 rounded text-[9px] font-black uppercase tracking-wider">{c.caseNo}</span>
              <h3 className="font-black text-slate-900 dark:text-white mt-2">{c.petitioner} vs. GVMC & Ors.</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Status: {c.status}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Next Hearing</p>
              <p className="text-xs font-black text-slate-900 dark:text-white mt-0.5">{c.nextHearing}</p>
              <button className="text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:underline mt-1">Subscribe Alerts</button>
            </div>
          </CivicCard>
        ))}
      </div>
    </div>
  );
}
