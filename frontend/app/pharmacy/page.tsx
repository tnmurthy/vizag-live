'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { getBackendUrl } from '@/lib/utils';

export default function PharmacyPage() {
  const [search, setSearch] = useState('');
  const [only24Hr, setOnly24Hr] = useState(false);
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPharmacies = async () => {
    setLoading(true);
    try {
      // TODO: GET /api/v2/civic/pharmacies?medicine=&only24hr=&lat=&lng=
      // const res = await fetch(`${getBackendUrl()}/api/v2/civic/pharmacies?medicine=${search}&only24hr=${only24Hr}`);
      // const data = await res.json();
      // setPharmacies(data.pharmacies);
    } catch (e) {
      console.error('Failed to load pharmacies', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900">PHARMACY FINDER</h1>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          Find nearest open pharmacies & medicine availability
        </p>
      </header>

      {/* Search Section */}
      <CivicCard className="p-6 space-y-4">
        <div className="flex gap-3 flex-wrap items-center">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search medicine name (e.g. Paracetamol, Metformin)…"
            className="flex-1 min-w-[220px] bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all text-slate-900"
          />
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <div
              onClick={() => setOnly24Hr(v => !v)}
              className={`w-10 h-5 rounded-full transition-colors relative ${only24Hr ? 'bg-blue-600' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${only24Hr ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">24-hr only</span>
          </label>
          <button
            onClick={fetchPharmacies}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all"
          >
            {loading ? 'Searching…' : 'Find'}
          </button>
        </div>
      </CivicCard>

      {/* Map Placeholder */}
      <CivicCard className="overflow-hidden">
        <div className="h-48 bg-slate-100 flex items-center justify-center border-b border-slate-200">
          {/* TODO: integrate Leaflet/Google Maps showing pharmacy locations */}
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">[ Map Placeholder – Leaflet integration ]</p>
        </div>
      </CivicCard>

      {/* Nearest Pharmacies List */}
      <div className="space-y-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-500">Nearest Open Pharmacies</h2>
        {pharmacies.length === 0 ? (
          <CivicCard className="p-10 text-center text-slate-400 italic text-sm">
            {/* TODO: skeleton loader */}
            Search for a medicine to see nearby pharmacies.
          </CivicCard>
        ) : (
          pharmacies.map((p, idx) => (
            <CivicCard key={idx} className="p-5 flex items-center justify-between">
              {/* TODO: render pharmacy name, distance, hours, stock status */}
              <pre className="text-xs text-slate-500">{JSON.stringify(p, null, 2)}</pre>
            </CivicCard>
          ))
        )}
      </div>
    </div>
  );
}
