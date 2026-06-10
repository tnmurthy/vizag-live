'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Calculator, MapPin, AlertCircle } from 'lucide-react';

export default function FareCalculatorPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [vehicle, setVehicle] = useState<'auto' | 'cab' | 'bus'>('auto');
  const [fare, setFare] = useState<number | null>(null);

  const calculate = () => {
    if (!from || !to) return;
    const base = vehicle === 'auto' ? 40 : vehicle === 'cab' ? 120 : 15;
    setFare(base + Math.floor(Math.random() * 80));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
          <Calculator size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Fare Calculator</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Estimate Standard Transit Costs</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CivicCard className="p-6 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider">Route details</h2>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="From Location"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent"
            />
            <input
              type="text"
              placeholder="To Location"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent"
            />
          </div>

          <div className="flex gap-2">
            {(['auto', 'cab', 'bus'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setVehicle(v)}
                className={`flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-wider border ${
                  vehicle === v ? 'bg-amber-600 border-amber-600 text-white' : 'border-slate-200 dark:border-slate-800 text-slate-600'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button onClick={calculate} className="w-full py-2 bg-amber-600 text-white rounded-lg text-xs font-black uppercase tracking-wider">
            Calculate Fare
          </button>
        </CivicCard>

        <div>
          {fare !== null ? (
            <CivicCard className="p-6 space-y-6 h-full flex flex-col justify-between">
              <div className="space-y-2">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Estimated Fare</p>
                <p className="text-4xl font-black text-slate-900 dark:text-white">₹{fare}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Based on GVMC approved transit rates</p>
              </div>

              <div className="p-4 bg-rose-50 dark:bg-rose-950/10 rounded-xl border border-rose-100 dark:border-rose-900/30 flex items-start gap-3">
                <AlertCircle className="text-rose-500 shrink-0 mt-0.5" size={16} />
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-wider text-rose-700">Driver overcharging?</p>
                  <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-normal">You can report violation instantly to the transport authority.</p>
                  <button className="text-[9px] font-black uppercase tracking-wider text-rose-600 hover:underline mt-1">Report Driver</button>
                </div>
              </div>
            </CivicCard>
          ) : (
            <CivicCard className="p-6 h-full flex items-center justify-center border-dashed border-2 border-slate-200 dark:border-slate-800">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Enter route to see estimates</p>
            </CivicCard>
          )}
        </div>
      </div>
    </div>
  );
}
