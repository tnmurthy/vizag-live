'use client';

import { Activity } from 'lucide-react';
import CivicCard from './ui/CivicCard';

export default function HospitalBedWidget() {
  return (
    <CivicCard className="p-5 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-500">
            <Activity size={20} />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">Emergency Beds</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">King George Hospital (KGH)</p>
          </div>
        </div>
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">10m ago</span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs font-black uppercase tracking-wider">
        <div className="p-2 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
          <p className="text-[9px] text-slate-400 mb-0.5">ICU</p>
          <p className="text-emerald-500">12 Free</p>
        </div>
        <div className="p-2 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
          <p className="text-[9px] text-slate-400 mb-0.5">General</p>
          <p className="text-emerald-500">45 Free</p>
        </div>
        <div className="p-2 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
          <p className="text-[9px] text-slate-400 mb-0.5">Ventilator</p>
          <p className="text-rose-500">0 Free</p>
        </div>
      </div>
    </CivicCard>
  );
}
