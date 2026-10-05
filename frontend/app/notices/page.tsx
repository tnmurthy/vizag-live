'use client';

import { useEffect, useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Megaphone } from 'lucide-react';
import { istTime, loadOfficialAlerts, type OfficialAlert } from '@/lib/officialAlerts';

// Official alerts only. This page used to call the backend (not hosted) and,
// when that failed, showed an invented "Heavy Rain Warning: Flash flood risk
// in Gajuwaka Ward 65" as live (docs/DATA_STANDARDS.md, rules 1 and 4).

const SEVERITY_STYLE: Record<string, string> = {
  critical: 'bg-rose-50 text-rose-600',
  high: 'bg-orange-50 text-orange-600',
  medium: 'bg-amber-50 text-amber-600',
  low: 'bg-sky-50 text-sky-600',
};

export default function NoticesPage() {
  const [alerts, setAlerts] = useState<OfficialAlert[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadOfficialAlerts()
      .then(setAlerts)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
          <Megaphone size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Official Alerts</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
            IMD, CWC and AP SDMA warnings for Visakhapatnam · via NDMA SACHET
          </p>
        </div>
      </header>

      {loading ? (
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center py-6">Loading alerts...</p>
      ) : alerts === null ? (
        <CivicCard className="p-12 text-center text-slate-400 italic text-sm border-dashed border-2">
          Official alerts could not be loaded. Check{' '}
          <a href="https://sachet.ndma.gov.in/" className="underline" target="_blank" rel="noopener noreferrer">sachet.ndma.gov.in</a>.
        </CivicCard>
      ) : alerts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-350">
          {alerts.map((a) => (
            <CivicCard key={a.id} className="p-6 space-y-3" accentColor={a.severity === 'critical' || a.severity === 'high' ? 'danger' : 'alert'}>
              <div className="flex justify-between items-start gap-2">
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${SEVERITY_STYLE[a.severity] ?? SEVERITY_STYLE.low}`}>
                  {a.severity}
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{a.event ?? a.type}</span>
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-base">{a.title}</h3>
              {a.message && <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">{a.message}</p>}
              <p className="text-[10px] text-slate-400">
                {a.issuer} · until {istTime(a.expiresAt)} ·{' '}
                <a href={a.link} className="underline" target="_blank" rel="noopener noreferrer">CAP source</a>
              </p>
            </CivicCard>
          ))}
        </div>
      ) : (
        <CivicCard className="p-12 text-center text-slate-400 italic text-sm border-dashed border-2">
          No official alerts in force for Visakhapatnam right now.
        </CivicCard>
      )}
    </div>
  );
}
