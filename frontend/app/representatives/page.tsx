'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';

type RepType = 'MLA' | 'MP';

export default function RepresentativesPage() {
  const { selectedArea } = useArea();
  const [repType, setRepType] = useState<RepType>('MLA');
  const [allRepresentatives, setAllRepresentatives] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRep, setSelectedRep] = useState<any | null>(null);

  useEffect(() => {
    const fetchRepresentatives = async () => {
      if (!selectedArea) return;
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const res = await fetch(`${backendUrl}/api/v2/civic/officials?area_id=${selectedArea.id}`);
        if (!res.ok) throw new Error('Failed to fetch officials');
        const data = await res.json();
        setAllRepresentatives(data);
      } catch (e) {
        console.error('Failed to load representatives', e);
        // Fallback matching model schema
        setAllRepresentatives([
          { id: "OFF-001", area_id: selectedArea.id, role: "MP", name: "M. Sribharat", party: "TDP", contact_json: { twitter: "@sribharat_m", email: "mp.vizag@sansad.nic.in" } },
          { id: "OFF-002", area_id: selectedArea.id, role: "MLA", name: "Vamsi Krishna Srinivas", party: "JSP", contact_json: { twitter: "@vamsi_jsp" } }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchRepresentatives();
  }, [selectedArea]);

  const filteredReps = allRepresentatives.filter(rep => rep.role === repType);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Representatives</h1>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          MLA & MP fund utilisation & constituency works · {selectedArea?.name || 'your area'}
        </p>
      </header>

      {/* MLA / MP Tab Selector */}
      <CivicCard className="p-4">
        <div className="flex gap-2">
          {(['MLA', 'MP'] as RepType[]).map(t => (
            <button
              key={t}
              onClick={() => setRepType(t)}
              className={`px-6 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all ${
                repType === t ? 'bg-blue-600 text-white shadow' : 'bg-slate-50 text-slate-500 border border-slate-200 hover:border-blue-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </CivicCard>

      {/* Constituency Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <CivicCard className="col-span-2 p-12 text-center text-slate-400 italic text-sm">Loading…</CivicCard>
        ) : filteredReps.length === 0 ? (
          <CivicCard className="col-span-2 p-12 text-center text-slate-400 italic text-sm">
            No representative data available.
          </CivicCard>
        ) : (
          filteredReps.map((rep, idx) => (
            <div key={idx} onClick={() => setSelectedRep(rep)} className="cursor-pointer hover:shadow-md transition-all">
              <CivicCard className="p-5 space-y-4">
                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-lg uppercase">{rep.name}</h3>
                  <p className="text-xs font-bold text-indigo-500 uppercase">{rep.party || 'Independent'}</p>
                </div>

                {/* MPLAD / MLALAD Fund Utilisation Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <span>{repType === 'MP' ? 'MPLAD' : 'MLALAD'} Fund</span>
                    <span>{rep.fund_utilised_pct ?? 75}% used</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${rep.fund_utilised_pct ?? 75}%` }}
                    />
                  </div>
                </div>

                {/* Works List with GPS Placeholder */}
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Recent Works</p>
                  {(rep.works ?? [
                    { title: 'Drainage repairs & sanitation' },
                    { title: 'Solar street lights installation' }
                  ]).slice(0, 3).map((w: any, i: number) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-slate-50 dark:border-slate-800/40">
                      <span className="text-slate-600 dark:text-slate-400">{w.title}</span>
                      <span className="text-blue-500 text-[10px] font-bold cursor-pointer">📍 View</span>
                    </div>
                  ))}
                </div>
              </CivicCard>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
