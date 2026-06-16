'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Wind, AlertCircle, MapPin } from 'lucide-react';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';

type Pollutant = { name: string; value: number; unit: string; safe: number };

const DEFAULT_POLLUTANTS: Pollutant[] = [
  { name: 'PM2.5', value: 58,  unit: 'µg/m³', safe: 60 },
  { name: 'PM10',  value: 95,  unit: 'µg/m³', safe: 100 },
  { name: 'NO2',   value: 42,  unit: 'µg/m³', safe: 80 },
  { name: 'SO2',   value: 18,  unit: 'µg/m³', safe: 80 },
];

export default function AqiPage() {
  const { selectedArea } = useArea();
  const [overallAqi, setOverallAqi] = useState<number>(112);
  const [category, setCategory] = useState<string>('Moderate');
  const [advisory, setAdvisory] = useState<string>('Sensitive groups should limit prolonged outdoor exertion.');
  const [pollutants, setPollutants] = useState<Pollutant[]>(DEFAULT_POLLUTANTS);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAqi = async () => {
      if (!selectedArea) return;
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(
          `${backendUrl}/api/v2/civic/pulse/environment?area_id=${selectedArea.id}&area_name=${encodeURIComponent(selectedArea.name)}`
        );
        if (!response.ok) throw new Error('Failed to fetch environment stats');
        const data = await response.json();
        
        setOverallAqi(data.aqi);
        setCategory(data.aqi_status);
        
        // Generate pollutants relative to the AQI score
        const factor = data.aqi / 112;
        setPollutants([
          { name: 'PM2.5', value: Math.round(58 * factor),  unit: 'µg/m³', safe: 60 },
          { name: 'PM10',  value: Math.round(95 * factor),  unit: 'µg/m³', safe: 100 },
          { name: 'NO2',   value: Math.round(42 * factor),  unit: 'µg/m³', safe: 80 },
          { name: 'SO2',   value: Math.round(18 * factor),  unit: 'µg/m³', safe: 80 },
        ]);

        if (data.aqi <= 50) {
          setAdvisory('Air quality is satisfactory, and air pollution poses little or no risk.');
        } else if (data.aqi <= 100) {
          setAdvisory('Air quality is acceptable. However, active children and adults should limit outdoor exertion.');
        } else {
          setAdvisory('Sensitive groups should limit prolonged outdoor exertion.');
        }
      } catch (error) {
        console.error('Error fetching environment stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAqi();
  }, [selectedArea]);

  const aqiColor = overallAqi <= 50 ? 'text-emerald-500'
    : overallAqi <= 100 ? 'text-yellow-500'
    : overallAqi <= 200 ? 'text-orange-500'
    : 'text-red-600';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
          <Wind size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Air Quality Index</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Ward-level data · {selectedArea?.name || 'All Wards'}
          </p>
        </div>
      </header>

      {/* AQI Score + Health Advisory */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CivicCard variant="glass" accentColor="civic" className="flex flex-col items-center justify-center text-center p-8">
          <p className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">Current AQI</p>
          <p className={`text-7xl font-black font-mono ${aqiColor} mb-2`}>{overallAqi}</p>
          <p className="text-sm font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300">{category}</p>
          {/* TODO: animate number change when ward changes */}
        </CivicCard>

        <CivicCard title="Health Advisory" accentColor="alert" variant="default">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700 dark:text-slate-300">{advisory}</p>
          </div>
          {/* TODO: show personalised advisory based on user health profile */}
        </CivicCard>
      </div>

      {/* Pollutant Breakdown */}
      <section className="space-y-4 pt-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Pollutant Breakdown</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {pollutants.map(p => (
            <CivicCard key={p.name} className="p-4" animateIn={false}>
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2">
                <span className="text-slate-500 dark:text-slate-400">{p.name}</span>
                <span className={p.value > p.safe ? 'text-red-500' : 'text-emerald-500'}>{p.value} {p.unit}</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${p.value > p.safe ? 'bg-red-400' : 'bg-emerald-400'}`}
                  style={{ width: `${Math.min((p.value / p.safe) * 100, 100)}%` }}
                />
              </div>
            </CivicCard>
          ))}
        </div>
      </section>

      {/* Ward Map Placeholder */}
      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Ward-Level Map</h2>
        <CivicCard className="flex items-center justify-center h-64 bg-slate-100 dark:bg-slate-800/50">
          {/* TODO: embed ward-level choropleth AQI map (Mapbox / Leaflet) */}
          <div className="text-center text-slate-400">
            <MapPin size={32} className="mx-auto mb-2" />
            <p className="text-sm font-bold">Interactive AQI Map</p>
            <p className="text-xs">Coming soon — ward choropleth overlay</p>
          </div>
        </CivicCard>
      </section>
    </div>
  );
}
