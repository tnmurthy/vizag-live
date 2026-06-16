'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Receipt, Search, Download, Clock } from 'lucide-react';

type TaxRecord = { year: string; amount: number; paid: boolean; date?: string };

const MOCK_HISTORY: TaxRecord[] = [
  { year: '2025-26', amount: 4800, paid: true,  date: '12 Apr 2025' },
  { year: '2024-25', amount: 4500, paid: true,  date: '03 Apr 2024' },
  { year: '2023-24', amount: 4200, paid: false  },
];

export default function PropertyTaxPage() {
  const [doorNumber, setDoorNumber] = useState<string>('');
  const [searched,   setSearched]   = useState<boolean>(false);
  // TODO: fetch dues from /api/v2/civic/property-tax?door=<doorNumber>
  const [dueAmount]  = useState<number>(4800);
  const [ownerName]  = useState<string>('Placeholder Owner');
  const [history]    = useState<TaxRecord[]>(MOCK_HISTORY);

  const handleSearch = () => {
    if (!doorNumber.trim()) return;
    // TODO: call API, populate dueAmount & history
    setSearched(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-500 shrink-0">
          <Receipt size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Property Tax</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            GVMC — Door Number Search
          </p>
        </div>
      </header>

      {/* Door Number Search */}
      <CivicCard variant="glass" accentColor="civic" className="p-6 space-y-4">
        <label className="block text-xs font-black uppercase tracking-widest text-slate-500">Door / Property Number</label>
        <div className="flex gap-3">
          <input
            type="text"
            value={doorNumber}
            onChange={e => setDoorNumber(e.target.value)}
            placeholder="e.g. 14-1-23/A, MVP Colony"
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-5 py-3 bg-violet-600 text-white text-sm font-black uppercase rounded-xl hover:bg-violet-700 transition-colors"
          >
            <Search size={16} /> Search
          </button>
        </div>
      </CivicCard>

      {/* Tax Dues Display */}
      {searched && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CivicCard title="Current Dues" accentColor="alert" variant="default" className="p-6 text-center">
              <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">{ownerName}</p>
              <p className="text-5xl font-black text-violet-600 dark:text-violet-400 mb-4">₹{dueAmount.toLocaleString()}</p>
              {/* TODO: add UPI / Net Banking payment gateway link */}
              <button className="flex items-center gap-2 mx-auto px-5 py-2.5 bg-violet-600 text-white text-xs font-black uppercase rounded-xl hover:bg-violet-700 transition-colors">
                <Download size={14} /> Download Challan
              </button>
            </CivicCard>

            <CivicCard title="Payment History" variant="default">
              {/* TODO: populate from API response */}
              <div className="space-y-3">
                {history.map(r => (
                  <div key={r.year} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-slate-400" />
                      <span className="font-bold text-slate-900 dark:text-white">{r.year}</span>
                    </div>
                    <span className={`text-xs font-black uppercase px-2 py-1 rounded-full ${r.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {r.paid ? `Paid · ${r.date}` : 'Unpaid'}
                    </span>
                  </div>
                ))}
              </div>
            </CivicCard>
          </div>
        </>
      )}
    </div>
  );
}
