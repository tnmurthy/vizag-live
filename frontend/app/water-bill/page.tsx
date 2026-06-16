'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Droplets, Search, FileText } from 'lucide-react';

export default function WaterBillPage() {
  const [consumerNo, setConsumerNo] = useState('');
  const [searched, setSearched] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
          <Droplets size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Water Bill</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Pay & Dispute Water Charges</p>
        </div>
      </header>

      <CivicCard className="p-6">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Enter 10-digit Consumer Number"
            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent"
            value={consumerNo}
            onChange={(e) => setConsumerNo(e.target.value)}
          />
          <button 
            onClick={() => setSearched(true)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-black uppercase tracking-wider"
          >
            Search
          </button>
        </div>
      </CivicCard>

      {searched && (
        <CivicCard className="p-6 space-y-4">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-400">Current Dues</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white">₹750.00</p>
            </div>
            <button className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-xs font-black uppercase tracking-wider">
              Pay Now
            </button>
          </div>
          <div className="flex gap-3 justify-end">
            <button className="px-4 py-2 border rounded-lg text-xs font-black uppercase tracking-wider text-rose-500">
              Raise Dispute
            </button>
          </div>
        </CivicCard>
      )}
    </div>
  );
}
