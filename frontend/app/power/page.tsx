'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useArea } from '@/lib/AreaContext';
import { Zap, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';

export default function PowerPage() {
  const { selectedArea } = useArea();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [isNormal, setIsNormal] = useState(true);

  useEffect(() => {
    const fetchPowerAlerts = async () => {
      if (!selectedArea) return;
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/power/alerts?area_id=${selectedArea.id}`);
        if (!response.ok) throw new Error('Failed to fetch power alerts');
        const data = await response.json();
        
        setAlerts(data);
        setIsNormal(data.length === 0);
      } catch (error) {
        console.error('Error fetching power alerts:', error);
        setIsNormal(true); // default to normal on error
      }
    };

    fetchPowerAlerts();
  }, [selectedArea]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
          <Zap size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Power Status</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">Grid intelligence for {selectedArea?.name || 'your area'}</p>
        </div>
      </header>

      {/* Main Status Hero */}
      <CivicCard 
        variant="glass"
        className={`p-10 text-center flex flex-col items-center justify-center ${
          isNormal ? '' : 'border-amber-500/30 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-500/5'
        }`} 
        accentColor={isNormal ? 'success' : 'alert'}
      >
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-sm border ${
          isNormal ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-500/20 border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 animate-pulse-slow'
        }`}>
          {isNormal ? <CheckCircle2 size={40} /> : <AlertTriangle size={40} />}
        </div>
        
        <h2 className={`text-2xl sm:text-3xl font-black tracking-tight uppercase mb-2 ${isNormal ? 'text-slate-900 dark:text-white' : 'text-amber-600 dark:text-amber-400'}`}>
          {isNormal ? 'GRID STATUS: NORMAL' : 'PARTIAL OUTAGE DETECTED'}
        </h2>
        <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest max-w-md">
          {isNormal 
            ? 'APEPDCL reports stable power supply in your zone.' 
            : 'Unscheduled interruption reported in local sub-station.'}
        </p>
      </CivicCard>

      {/* Active Alerts */}
      {!isNormal && (
        <section className="space-y-4 pt-2">
          <h2 className="heading-section text-slate-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            Active Alerts
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {alerts.map(alert => (
              <CivicCard key={alert.id} className="p-6 md:p-8 flex flex-col md:flex-row justify-between gap-6" accentColor="danger">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge color="red">{alert.type}</Badge>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">{alert.id}</span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase leading-tight">{alert.reason}</h3>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Affected Regions: {alert.area}</p>
                </div>
                
                <div className="flex gap-6 sm:gap-8 items-center bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/10 shrink-0">
                  <div className="text-center">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Started</p>
                    <p className="font-mono font-bold text-slate-900 dark:text-white">{alert.start}</p>
                  </div>
                  <div className="w-px h-8 bg-slate-200 dark:bg-white/10"></div>
                  <div className="text-center">
                    <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-1">ETA Restore</p>
                    <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{alert.eta}</p>
                  </div>
                </div>
              </CivicCard>
            ))}
          </div>
        </section>
      )}

      {/* Planned Maintenance */}
      <section className="space-y-4 pt-4">
        <h2 className="heading-section text-slate-500">Planned Maintenance</h2>
        <CivicCard className="p-0 overflow-hidden">
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {[
              { date: 'June 08', time: '10:00 AM - 01:00 PM', reason: 'Line Stringing Work' },
              { date: 'June 12', time: '02:00 PM - 05:00 PM', reason: 'Tree Pruning & Safety' }
            ].map((m, idx) => (
              <div key={idx} className="p-4 sm:p-5 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white uppercase leading-tight mb-1">{m.reason}</p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={12} /> {m.time}
                  </p>
                </div>
                <Badge color="slate">{m.date}</Badge>
              </div>
            ))}
          </div>
        </CivicCard>
      </section>

      {/* Report Button */}
      <CivicCard className="p-8 text-center bg-slate-50/50 dark:bg-white/[0.02] border-dashed border-slate-200 dark:border-white/10 shadow-none flex flex-col items-center">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">Experiencing a blackout not listed here?</p>
        <Button variant="secondary" rightIcon={<Zap size={16} />}>
          Report No-Power
        </Button>
      </CivicCard>
    </div>
  );
}
