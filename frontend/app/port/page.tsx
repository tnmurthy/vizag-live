'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Ship, Anchor, AlertTriangle } from 'lucide-react';

type Vessel = {
  id: string;
  name: string;
  type: string;
  berth: string;
  eta: string;
  cargo: string;
  status: 'Berthed' | 'Arriving' | 'Departing';
};

const MOCK_VESSELS: Vessel[] = [
  { id: 'v1', name: 'MV Pacific Star',    type: 'Bulk Carrier', berth: 'EQ-3', eta: '06:00',  cargo: 'Coal',        status: 'Berthed'  },
  { id: 'v2', name: 'MT Global Voyager',  type: 'Tanker',       berth: 'LQ-7', eta: '09:30',  cargo: 'Crude Oil',   status: 'Arriving' },
  { id: 'v3', name: 'MV Eastern Promise', type: 'Container',    berth: 'CQ-1', eta: '14:00',  cargo: 'Containers',  status: 'Departing'},
  { id: 'v4', name: 'MV Vizag Pride',     type: 'General',      berth: 'GQ-2', eta: '18:45',  cargo: 'Steel Coils', status: 'Arriving' },
];

const STATUS_COLOR: Record<Vessel['status'], string> = {
  Berthed:   'text-emerald-500 bg-emerald-500/10',
  Arriving:  'text-blue-500 bg-blue-500/10',
  Departing: 'text-amber-500 bg-amber-500/10',
};

export default function PortPage() {
  // TODO: fetch vessel schedule from /api/v2/civic/port/vessels
  const [vessels]        = useState<Vessel[]>(MOCK_VESSELS);
  const [gateAlert]      = useState<string>('Heavy vehicle queuing at Gate 3 — expect 20-min delay');
  const [berthOccupancy] = useState<number>(68);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 shrink-0">
          <Ship size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Vizag Port</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Vessel schedule · Berth occupancy · Gate traffic
          </p>
        </div>
      </header>

      {/* Berth Occupancy + Gate Alert */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CivicCard title="Berth Occupancy" accentColor="civic" variant="default">
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
              <span className="text-slate-500">Current Load</span>
              <span className="text-indigo-500">{berthOccupancy}%</span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-400 to-indigo-600 transition-all duration-700" style={{ width: `${berthOccupancy}%` }} />
            </div>
          </div>
          {/* TODO: breakdown by berth type (oil/dry/container) */}
        </CivicCard>

        <CivicCard title="Gate Traffic Alert" accentColor="alert" variant="default">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700 dark:text-slate-300">{gateAlert}</p>
          </div>
        </CivicCard>
      </div>

      {/* Vessel Schedule Table */}
      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Today&rsquo;s Vessel Schedule</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-[10px] uppercase tracking-widest font-black text-slate-500">
              <tr>
                {['Vessel', 'Type', 'Berth', 'ETA', 'Cargo', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {vessels.map(v => (
                <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Anchor size={14} className="text-indigo-400" />{v.name}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{v.type}</td>
                  <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">{v.berth}</td>
                  <td className="px-4 py-3 font-mono">{v.eta}</td>
                  <td className="px-4 py-3 text-slate-500">{v.cargo}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${STATUS_COLOR[v.status]}`}>{v.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
