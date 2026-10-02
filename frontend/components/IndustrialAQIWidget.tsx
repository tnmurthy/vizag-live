'use client';

import { useState, useEffect } from 'react';
import CivicCard from './ui/CivicCard';
import { useArea } from '@/lib/AreaContext';
import { Factory, Wind, Info } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';
import DataUnavailable from './ui/DataUnavailable';

export default function IndustrialAQIWidget() {
  const { selectedArea } = useArea();
  const [stats, setEnv] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEnv = async () => {
      setIsLoading(true);
      try {
        const areaId = selectedArea?.id || 'all';
        const areaName = selectedArea?.name || '';
        const res = await fetch(`${getBackendUrl()}/api/v2/civic/pulse/environment?area_id=${areaId}&area_name=${encodeURIComponent(areaName)}`);
        const data = res.ok ? await res.json() : null;
        setEnv(data && typeof data.aqi === 'number' ? data : null);
      } catch (error) {
        console.error('AQI fetch error:', error);
        setEnv(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEnv();
  }, [selectedArea]);

  if (isLoading) return <div className="h-40 animate-pulse bg-slate-100 rounded-xl" />;

  if (!stats) {
    return (
      <CivicCard title="Industrial Air Watch" subtitle="Gajuwaka-Steel Plant Corridor" accentColor="success">
        <DataUnavailable compact what="Air quality" />
      </CivicCard>
    );
  }

  const isIndustrial = stats.aqi > 100;

  return (
    <CivicCard title="Industrial Air Watch" subtitle="Gajuwaka-Steel Plant Corridor" accentColor={isIndustrial ? "alert" : "success"}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm border ${
                isIndustrial ? 'bg-red-50 border-red-100 text-red-600' : 'bg-emerald-50 border-emerald-100 text-emerald-600'
              }`}>
                <Factory size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none mb-1">Live AQI Index</p>
                <p className={`text-2xl font-black ${isIndustrial ? 'text-red-600' : 'text-emerald-600'}`}>
                  {stats?.aqi}
                </p>
              </div>
           </div>
           <div className="text-right">
              <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full border ${
                isIndustrial ? 'bg-red-50 border-red-200 text-red-600' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
              }`}>
                {stats?.aqi_status}
              </span>
           </div>
        </div>

        {isIndustrial && (
           <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 flex items-start gap-3">
              <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase leading-relaxed">
                Industrial activity high. Sensitive groups in Gajuwaka advised to limit outdoor exposure.
              </p>
           </div>
        )}

        {/* Wind direction and sensor count were hard-coded ("East to West",
            "12 Active"); only fields the source provides are shown. */}
        {typeof stats.wind_speed_kmh === 'number' && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-50 dark:border-white/5">
             <Wind size={14} className="text-slate-400" />
             <div>
                <p className="text-[8px] font-bold text-slate-400 uppercase">Wind Speed</p>
                <p className="text-[10px] font-black text-slate-700 dark:text-white uppercase">{stats.wind_speed_kmh} km/h</p>
             </div>
          </div>
        )}
      </div>
    </CivicCard>
  );
}
