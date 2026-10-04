'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Waves, AlertTriangle } from 'lucide-react';

export default function TidalPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
          <Waves size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Tidal Forecast</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Fishermen Marine & High Tide Advisory</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CivicCard className="p-6 md:col-span-2 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider">Today&rsquo;s Tide Chart</h2>
          <div className="p-6 bg-slate-50 dark:bg-slate-950/20 rounded-xl space-y-4 text-xs font-bold text-slate-600 dark:text-slate-400">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-black">Low Tide</span>
              <span>02:14 AM (0.24m)</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-black text-rose-500">High Tide</span>
              <span className="text-rose-500 font-black">08:35 AM (1.45m)</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-black">Low Tide</span>
              <span>02:50 PM (0.12m)</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="font-black text-rose-500">High Tide</span>
              <span className="text-rose-500 font-black">09:12 PM (1.62m)</span>
            </div>
          </div>
        </CivicCard>

        <CivicCard className="p-6 space-y-4 border-amber-500/20 bg-amber-50/20 dark:bg-amber-950/10">
          <div className="flex items-center gap-2 text-amber-500">
            <AlertTriangle size={20} />
            <h2 className="text-xs font-black uppercase tracking-widest">Marine Warning</h2>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-bold">
            Wind speed expected at 22-26 knots. Waves reaching up to 2.4 meters near Rushikonda and Bheemili. Fishermen are advised not to venture into the deep sea.
          </p>
        </CivicCard>
      </div>
    </div>
  );
}
