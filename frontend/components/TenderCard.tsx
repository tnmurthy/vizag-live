'use client';

import { FileText, Calendar, Download } from 'lucide-react';
import CivicCard from './ui/CivicCard';

type TenderProps = {
  title?: string;
  department?: string;
  value?: string;
  deadline?: string;
};

export default function TenderCard({
  title = 'Supply & laying of 100mm dia DI water pipeline in MVP Colony',
  department = 'Water Supply Department',
  value = '₹12.4 Lakhs',
  deadline = 'June 25, 2026',
}: TenderProps) {
  return (
    <CivicCard className="p-6 space-y-4">
      <div className="flex justify-between items-start">
        <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 rounded text-[9px] font-black uppercase tracking-wider">
          {department}
        </span>
        <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1">
          <Calendar size={12} />
          <span>Due {deadline}</span>
        </span>
      </div>

      <h3 className="font-black text-slate-900 dark:text-white text-base leading-snug">{title}</h3>

      <div className="flex justify-between items-center border-t pt-3">
        <div>
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Estimated Value</p>
          <p className="text-sm font-black text-slate-900 dark:text-white mt-0.5">{value}</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-black uppercase tracking-wider">
          <Download size={12} />
          <span>Download NIT</span>
        </button>
      </div>
    </CivicCard>
  );
}
