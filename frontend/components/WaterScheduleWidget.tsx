'use client';

import { Droplets, Bell } from 'lucide-react';
import CivicCard from './ui/CivicCard';

export default function WaterScheduleWidget() {
  return (
    <CivicCard className="p-5 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
            <Droplets size={20} />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">Water Supply</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Ward 12 (MVP Colony)</p>
          </div>
        </div>
        <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/10 text-emerald-600 rounded text-[9px] font-black uppercase tracking-wider">Active</span>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
          <span>Next Scheduled Supply</span>
          <span className="text-slate-950 dark:text-white font-black">Tomorrow 06:00 AM</span>
        </div>
        <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
          <span>Duration</span>
          <span className="text-slate-950 dark:text-white font-black">1.5 Hours</span>
        </div>
      </div>

      <button className="w-full py-2 bg-blue-600 text-white rounded-lg text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2">
        <Bell size={14} />
        <span>Notify Me</span>
      </button>
    </CivicCard>
  );
}
