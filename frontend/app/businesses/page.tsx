'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Store, Search, Plus } from 'lucide-react';

type Business = {
  name: string;
  category: string;
  ward: string;
  phone: string;
};

const MOCK_BUSINESSES: Business[] = [
  { name: 'Srinivasa Kirana Store', category: 'Grocery', ward: 'Ward 12', phone: '+91 99999 11111' },
  { name: 'Coastal Auto Repairs', category: 'Automotive', ward: 'Ward 15', phone: '+91 99999 22222' },
];

export default function BusinessesPage() {
  const [search, setSearch] = useState('');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
            <Store size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Local Businesses</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Directory of Neighborhood Services</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-black uppercase tracking-wider">
          <Plus size={16} />
          <span>Add Business</span>
        </button>
      </header>

      <CivicCard className="p-4">
        <input
          type="text"
          placeholder="Search businesses, services, shops..."
          className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </CivicCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_BUSINESSES.map((b, idx) => (
          <CivicCard key={idx} className="p-6 space-y-4">
            <div>
              <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 rounded text-[9px] font-black uppercase tracking-wider">{b.category}</span>
              <h3 className="font-black text-slate-900 dark:text-white mt-2">{b.name}</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">{b.ward}</p>
            </div>
            <div className="border-t pt-3 flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400">
              <span>{b.phone}</span>
              <span className="px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/10 text-emerald-600 rounded text-[10px]">UPI Active</span>
            </div>
          </CivicCard>
        ))}
      </div>
    </div>
  );
}
