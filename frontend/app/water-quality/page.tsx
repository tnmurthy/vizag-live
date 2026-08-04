'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { getBackendUrl } from '@/lib/utils';

const ZONES = ['All Zones', 'Gajuwaka', 'Maddilapalem', 'MVP Colony', 'Rushikonda', 'Old Town', 'Simhachalam'];
const PARAMETERS = ['TDS (mg/L)', 'pH', 'Coliform (CFU/100ml)', 'Turbidity (NTU)'];

export default function WaterQualityPage() {
  const [zone, setZone] = useState('All Zones');
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isSafe, setIsSafe] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWaterData();
  }, [zone]);

  const fetchWaterData = async () => {
    setLoading(true);
    try {
      // TODO: GET /api/v2/civic/water-quality?zone=
      // const res = await fetch(`${getBackendUrl()}/api/v2/civic/water-quality?zone=${encodeURIComponent(zone)}`);
      // const data = await res.json();
      // setTestResults(data.latest_results);
      // setIsSafe(data.is_safe);
    } catch (e) {
      console.error('Failed to load water quality data', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <header className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900">WATER QUALITY</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            GVMC drinking water test results by zone
          </p>
        </div>
        {/* Safe-to-drink badge */}
        {isSafe !== null && (
          <span className={`px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-widest ${isSafe ? 'bg-emerald-100 text-emerald-700 border border-emerald-300' : 'bg-red-100 text-red-700 border border-red-300'}`}>
            {isSafe ? '✅ Safe to Drink' : '⚠️ Not Safe'}
          </span>
        )}
      </header>

      {/* Zone Selector */}
      <CivicCard className="p-4">
        <div className="flex gap-2 flex-wrap">
          {ZONES.map(z => (
            <button
              key={z}
              onClick={() => setZone(z)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                zone === z ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-blue-300'
              }`}
            >
              {z}
            </button>
          ))}
        </div>
      </CivicCard>

      {/* Latest Test Results Table */}
      <CivicCard className="p-6 space-y-4">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-500">Latest Test Results</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Parameter</th>
                <th className="text-center pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Value</th>
                <th className="text-center pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Limit</th>
                <th className="text-center pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                PARAMETERS.map(p => (
                  <tr key={p} className="border-b border-slate-50">
                    <td className="py-3 font-semibold text-slate-600">{p}</td>
                    <td colSpan={3} className="py-3 text-center text-slate-300 animate-pulse">Loading…</td>
                  </tr>
                ))
              ) : testResults.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400 italic">
                    {/* TODO: populate from API */}
                    No test data available for this zone.
                  </td>
                </tr>
              ) : (
                testResults.map((r, idx) => (
                  <tr key={idx} className="border-b border-slate-50">
                    <td className="py-3 font-semibold text-slate-700">{r.parameter}</td>
                    <td className="py-3 text-center text-slate-700">{r.value}</td>
                    <td className="py-3 text-center text-slate-400">{r.limit}</td>
                    <td className="py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${r.safe ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {r.safe ? 'OK' : 'FAIL'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CivicCard>

      {/* Test History Chart Placeholder */}
      <CivicCard className="p-6 space-y-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-500">Test History (30 days)</h2>
        <div className="h-40 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
          {/* TODO: integrate Chart.js / Recharts line chart for historical water quality */}
          <p className="text-xs font-black uppercase tracking-widest text-slate-300">[ Chart Placeholder – Recharts ]</p>
        </div>
      </CivicCard>
    </div>
  );
}
