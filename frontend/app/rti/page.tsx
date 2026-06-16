'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { HelpCircle, Download } from 'lucide-react';

export default function RTIPage() {
  const [category, setCategory] = useState('water');
  const [template, setTemplate] = useState(
    'Under the Right to Information Act, 2005, I request the details of sanctioned water budget and pipelines laid down in Ward 12 in the financial year 2025-26.'
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-500">
          <HelpCircle size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">RTI Assistant</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Pre-filled RTI Templates & Officer Info</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CivicCard className="p-6 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider">Select Department</h2>
          <div className="flex flex-wrap gap-2">
            {['Water Works', 'Engineering', 'Town Planning', 'Health & Sanitation'].map((d) => (
              <button
                key={d}
                onClick={() => setCategory(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider ${
                  category === d ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-600'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Application Text</label>
            <textarea
              className="w-full h-32 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent leading-relaxed"
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
            />
          </div>

          <button className="w-full py-2 bg-violet-600 text-white rounded-lg text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2">
            <Download size={14} />
            <span>Download Form PDF</span>
          </button>
        </CivicCard>

        <CivicCard className="p-6 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider">Public Information Officer (PIO)</h2>
          <div className="p-4 bg-slate-50 dark:bg-slate-950/20 rounded-xl space-y-2 text-xs font-bold text-slate-600 dark:text-slate-400">
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Name</span>
              <p className="text-slate-900 dark:text-white mt-0.5">S. Ananda Kumar</p>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Designation</span>
              <p className="text-slate-900 dark:text-white mt-0.5">PIO, GVMC Zone 3</p>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Office Address</span>
              <p className="text-slate-900 dark:text-white mt-0.5">Zone 3 Office, MVP Colony, Visakhapatnam</p>
            </div>
          </div>
        </CivicCard>
      </div>
    </div>
  );
}
