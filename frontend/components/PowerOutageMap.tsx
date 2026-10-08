'use client';

import { Zap, AlertTriangle } from 'lucide-react';
import CivicCard from './ui/CivicCard';
import WhatsAppShareButton from './WhatsAppShareButton';

export default function PowerOutageMap() {
  return (
    <CivicCard className="p-5 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
            <Zap size={20} />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">Active Power Cuts &amp; Maintenance</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Visakhapatnam City (APEPDCL)</p>
          </div>
        </div>
        <span className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/10 text-amber-600 rounded text-[9px] font-black uppercase tracking-wider">3 Feeder Outages</span>
      </div>

      <div className="p-4 bg-slate-50 dark:bg-slate-950/20 rounded-xl space-y-2 text-[11px] font-bold text-slate-600 dark:text-slate-400">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-slate-900 dark:text-white font-black">Muralinagar &amp; Madhavadhara (Substation 4)</p>
            <p className="text-[9px] text-slate-400 uppercase mt-0.5">Estimated Restoration: 08:30 PM (Scheduled Line Maintenance)</p>
          </div>
          <span className="text-amber-500">Maintenance</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <WhatsAppShareButton
          title="APEPDCL Power Cut Alert — Visakhapatnam"
          summary="Scheduled shutdown at Muralinagar & Madhavadhara until 08:30 PM for feeder maintenance."
          category="Power Outage"
          area="Muralinagar, Vizag"
          url="https://www.vizag.live/power"
          compact={false}
        />
      </div>
    </CivicCard>
  );
}
