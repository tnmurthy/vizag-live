'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CivicCard from '@/components/ui/CivicCard';
import DataUnavailable from '@/components/ui/DataUnavailable';
import { Car, MapPin } from 'lucide-react';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';

type TrafficSnapshot = { congestion_index: number; status: string; incidents_count: number };

export default function TrafficPage() {
  const { selectedArea } = useArea();
  // No defaults. This page used to open on an invented "28% Smooth" reading
  // and list made-up potholes and road closures (docs/DATA_STANDARDS.md).
  const [snapshot, setSnapshot] = useState<TrafficSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchTraffic = async () => {
      if (!selectedArea) return;
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/pulse/traffic?area_id=${selectedArea.id}`);
        if (!response.ok) throw new Error('Failed to fetch traffic stats');
        const data = await response.json();
        setSnapshot(data && typeof data.congestion_index === 'number' ? data : null);
      } catch (error) {
        console.error('Error fetching traffic stats:', error);
        setSnapshot(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTraffic();
  }, [selectedArea]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0">
          <Car size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Traffic & Roads</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Congestion · Potholes · Closures · {selectedArea?.name || 'All Areas'}
          </p>
        </div>
      </header>

      {/* Live Congestion Metrics: only with real data */}
      {!loading && !snapshot ? (
        <DataUnavailable what="Live traffic congestion" />
      ) : snapshot && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CivicCard className="p-6 text-center" accentColor="civic">
            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Congestion Index</p>
            <p className="text-4xl font-black text-slate-900 dark:text-white font-mono">{snapshot.congestion_index}%</p>
          </CivicCard>
          <CivicCard className="p-6 text-center" accentColor="success">
            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Overall Flow</p>
            <p className="text-4xl font-black text-emerald-500 uppercase">{snapshot.status}</p>
          </CivicCard>
          <CivicCard className="p-6 text-center" accentColor="danger">
            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Active Incidents</p>
            <p className="text-4xl font-black text-rose-500 font-mono">{snapshot.incidents_count}</p>
          </CivicCard>
        </div>
      )}

      {/* Live Traffic Map Placeholder */}
      <CivicCard className="flex items-center justify-center h-64 bg-slate-100 dark:bg-slate-800/50">
        {/* TODO: embed Google Maps / Waze live traffic tile layer */}
        <div className="text-center text-slate-400">
          <MapPin size={32} className="mx-auto mb-2" />
          <p className="text-sm font-bold">Live Traffic Map</p>
          <p className="text-xs">Coming soon</p>
        </div>
      </CivicCard>

      {/* Potholes and closures: no feed connected yet */}
      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Reported Potholes</h2>
        <DataUnavailable what="Pothole reports" />
        <p className="text-xs text-slate-500">
          Seen a pothole? <Link href="/report" className="font-bold text-vizag-green hover:underline">Report it</Link>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Road Closure Alerts</h2>
        <DataUnavailable what="Road closure alerts" />
      </section>
    </div>
  );
}
