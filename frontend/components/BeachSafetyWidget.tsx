'use client';

import { useState, useEffect } from 'react';
import CivicCard from './ui/CivicCard';
import Badge from './ui/Badge';
import { useArea } from '@/lib/AreaContext';
import { Waves, Wind, AlertTriangle, Anchor } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';
import DataUnavailable from './ui/DataUnavailable';

export default function BeachSafetyWidget() {
  const { selectedArea } = useArea();
  const [beaches, setBeaches] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSafety = async () => {
      setIsLoading(true);
      try {
        const areaId = selectedArea?.id || 'all';
        const res = await fetch(`${getBackendUrl()}/api/v2/civic/coastal/safety?area_id=${areaId}`);
        const data = res.ok ? await res.json() : [];
        setBeaches(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Beach safety fetch error:', error);
        setBeaches([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSafety();
  }, [selectedArea]);

  if (isLoading) return <div className="h-48 animate-pulse bg-slate-100 rounded-xl" />;

  const getFlagColor = (color: string) => {
    switch (color.toLowerCase()) {
      case 'red': return 'bg-red-500';
      case 'yellow': return 'bg-amber-400';
      case 'green': return 'bg-emerald-500';
      default: return 'bg-slate-400';
    }
  };

  return (
    <CivicCard title="Coastal Pulse" subtitle="Beach Safety & Tides" accentColor="civic">
      <div className="space-y-4">
        {beaches.length === 0 && (
          <DataUnavailable compact what="Beach safety" hint="Follow the flags and lifeguards on site." />
        )}
        {beaches.map((beach) => (
          <div key={beach.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 space-y-3">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-8 rounded-full ${getFlagColor(beach.flag_color)} shadow-sm`} title={`${beach.flag_color} Flag`} />
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase leading-tight">{beach.name}</h4>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5">Flag Status: {beach.flag_color}</p>
                </div>
              </div>
              <Badge color="slate">{beach.current_tide}</Badge>
            </div>

            {beach.warning_message && (
              <div className="flex items-start gap-2 p-2 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 text-[10px] font-bold text-red-700 dark:text-red-400 uppercase leading-tight">
                <AlertTriangle size={14} className="shrink-0" />
                <span>{beach.warning_message}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                <Waves size={12} className="text-blue-500" />
                <span>{beach.wave_height_m}m Waves</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                <Anchor size={12} className="text-slate-400" />
                <span>Next High: {beach.next_high_tide}</span>
              </div>
            </div>
          </div>
        ))}
        {/* The old footer credited "INCOIS & Coastal Police" for values that
            were generated from a hash. Attribution returns with a real source. */}
      </div>
    </CivicCard>
  );
}
