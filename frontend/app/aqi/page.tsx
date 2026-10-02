'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import DataUnavailable from '@/components/ui/DataUnavailable';
import { Wind, AlertCircle, MapPin } from 'lucide-react';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';

type AqiReading = { aqi: number; aqi_status: string };

// Advisory follows from a real reading; nothing is shown without one.
function advisoryFor(aqi: number): string {
  if (aqi <= 50) return 'Air quality is satisfactory, and air pollution poses little or no risk.';
  if (aqi <= 100) return 'Air quality is acceptable. However, active children and adults should limit outdoor exertion.';
  return 'Sensitive groups should limit prolonged outdoor exertion.';
}

export default function AqiPage() {
  const { selectedArea } = useArea();
  // No defaults: the page used to open on an invented AQI of 112 and derive a
  // pollutant breakdown by scaling hard-coded values (docs/DATA_STANDARDS.md).
  const [reading, setReading] = useState<AqiReading | null>(null);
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
        setReading(data && typeof data.aqi === 'number' ? { aqi: data.aqi, aqi_status: data.aqi_status } : null);
      } catch (error) {
        console.error('Error fetching environment stats:', error);
        setReading(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAqi();
  }, [selectedArea]);

  const aqiColor = !reading ? '' : reading.aqi <= 50 ? 'text-emerald-500'
    : reading.aqi <= 100 ? 'text-yellow-500'
    : reading.aqi <= 200 ? 'text-orange-500'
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
      {!loading && !reading ? (
        <DataUnavailable
          what="Air quality readings"
          hint="Check the CPCB / AP Pollution Control Board station readings for Visakhapatnam."
        />
      ) : reading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CivicCard variant="glass" accentColor="civic" className="flex flex-col items-center justify-center text-center p-8">
            <p className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">Current AQI</p>
            <p className={`text-7xl font-black font-mono ${aqiColor} mb-2`}>{reading.aqi}</p>
            <p className="text-sm font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300">{reading.aqi_status}</p>
          </CivicCard>

          <CivicCard title="Health Advisory" accentColor="alert" variant="default">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-amber-500 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-700 dark:text-slate-300">{advisoryFor(reading.aqi)}</p>
            </div>
          </CivicCard>
        </div>
      )}

      {/* Pollutant breakdown removed until a source provides per-pollutant readings. */}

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
