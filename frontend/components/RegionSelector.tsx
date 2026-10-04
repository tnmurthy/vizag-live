'use client';

import { useState } from 'react';
import { useArea } from '@/lib/AreaContext';
import CivicCard from './ui/CivicCard';
import { Search, MapPin, X } from 'lucide-react';

const MOCK_AREAS = [
  { id: 'gvmc-65', name: 'Gajuwaka', type: 'ward', parent: 'Visakhapatnam', slug: 'gajuwaka' },
  { id: 'gvmc-4', name: 'Madhurawada', type: 'ward', parent: 'Visakhapatnam', slug: 'madhurawada' },
  { id: 'pc-vizag', name: 'Visakhapatnam', type: 'parliamentary_constituency', parent: 'Andhra Pradesh', slug: 'visakhapatnam' },
  { id: 'gvmc-66', name: 'Auto Nagar', type: 'ward', parent: 'Visakhapatnam', slug: 'auto-nagar' },
];

export default function RegionSelector({ onClose }: { onClose?: () => void }) {
  const { setArea, selectedArea } = useArea();
  const [search, setSearch] = useState('');

  const filtered = MOCK_AREAS.filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase()) || 
    a.parent.toLowerCase().includes(search.toLowerCase()) ||
    a.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <CivicCard className="w-full shadow-2xl p-0" animateIn={false}>
      <div className="p-6 space-y-6 border-b border-slate-100 dark:border-white/5">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-black tracking-tight">Select Your Area</h2>
          {onClose && (
            <button onClick={onClose} className="p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
              <X size={20} />
            </button>
          )}
        </div>
        
        <div className="relative">
          <input
            autoFocus
            type="text"
            placeholder="Search Ward, Mandal, AC or PC..."
            className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2 custom-scrollbar bg-slate-50/50 dark:bg-white/[0.02]">
        {filtered.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm italic">
            No areas found matching &ldquo;{search}&rdquo;
          </div>
        ) : (
          filtered.map(area => (
            <button
              key={area.id}
              onClick={() => {
                setArea(area);
                if (onClose) onClose();
              }}
              className={`w-full p-4 rounded-xl text-left transition-all border ${
                selectedArea?.id === area.id 
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 shadow-sm' 
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 ${selectedArea?.id === area.id ? 'text-emerald-500' : 'text-slate-400'}`}>
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className={`font-bold ${selectedArea?.id === area.id ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                      {area.name}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mt-1">
                      {area.parent} • {area.type.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                {selectedArea?.id === area.id && (
                  <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded">
                    Current
                  </span>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </CivicCard>
  );
}
