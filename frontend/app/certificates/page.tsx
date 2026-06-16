'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { FileBadge, Search, CheckCircle } from 'lucide-react';

export default function CertificatesPage() {
  const [activeTab, setActiveTab] = useState<'birth' | 'death'>('birth');
  const [appNo, setAppNo] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const handleTrack = () => {
    if (!appNo) return;
    setStatus('Verified & Ready for Download');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-teal-500/10 flex items-center justify-center text-teal-500">
          <FileBadge size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Certificates</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Birth & Death Registrations</p>
        </div>
      </header>

      <div className="flex gap-2">
        <button
          onClick={() => { setActiveTab('birth'); setStatus(null); }}
          className={`px-4 py-2 rounded-lg font-black text-xs uppercase tracking-wider ${activeTab === 'birth' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}
        >
          Birth Certificate
        </button>
        <button
          onClick={() => { setActiveTab('death'); setStatus(null); }}
          className={`px-4 py-2 rounded-lg font-black text-xs uppercase tracking-wider ${activeTab === 'death' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}
        >
          Death Certificate
        </button>
      </div>

      <CivicCard className="p-6 space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider">Track Application</h2>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Application Number (e.g. GVMC-2026-XXXX)"
            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent"
            value={appNo}
            onChange={(e) => setAppNo(e.target.value)}
          />
          <button onClick={handleTrack} className="px-6 py-2 bg-teal-600 text-white rounded-lg text-xs font-black uppercase tracking-wider">
            Track
          </button>
        </div>
      </CivicCard>

      {status && (
        <CivicCard className="p-6 flex items-center justify-between border-teal-500/20 bg-teal-50/20 dark:bg-teal-950/10">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-teal-500" />
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-teal-600">Status</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{status}</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-black uppercase tracking-wider">
            Download PDF
          </button>
        </CivicCard>
      )}
    </div>
  );
}
