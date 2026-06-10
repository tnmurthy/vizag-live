'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Car, AlertTriangle, Construction, MapPin, Activity } from 'lucide-react';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';

type PotholeReport = { id: string; location: string; severity: 'High' | 'Medium' | 'Low'; reported: string };
type RoadClosure  = { id: string; road: string; reason: string; until: string };

const MOCK_POTHOLES: PotholeReport[] = [
  { id: 'p1', location: 'Beach Road near YMCA', severity: 'High',   reported: '2 hrs ago' },
  { id: 'p2', location: 'MVP Colony 10th Road',  severity: 'Medium', reported: '5 hrs ago' },
  { id: 'p3', location: 'Waltair Main Road',     severity: 'Low',    reported: '1 day ago' },
];

const MOCK_CLOSURES: RoadClosure[] = [
  { id: 'c1', road: 'Steel Plant Road', reason: 'Road widening works',    until: '15 Jun 2026' },
  { id: 'c2', road: 'Rushikonda Hill',  reason: 'Landslide clearance',    until: '12 Jun 2026' },
];

const SEVERITY_COLOR: Record<PotholeReport['severity'], string> = {
  High:   'text-red-500',
  Medium: 'text-yellow-500',
  Low:    'text-emerald-500',
};

export default function TrafficPage() {
  const { selectedArea } = useArea();
  const [congestionIndex, setCongestionIndex] = useState<number>(28);
  const [trafficStatus, setTrafficStatus] = useState<string>('Smooth');
  const [incidentsCount, setIncidentsCount] = useState<number>(0);
  const [potholes] = useState<PotholeReport[]>(MOCK_POTHOLES);
  const [closures] = useState<RoadClosure[]>(MOCK_CLOSURES);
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
        
        setCongestionIndex(data.congestion_index);
        setTrafficStatus(data.status);
        setIncidentsCount(data.incidents_count);
      } catch (error) {
        console.error('Error fetching traffic stats:', error);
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
            Live congestion · Potholes · Closures · {selectedArea?.name || 'All Areas'}
          </p>
        </div>
      </header>

      {/* Live Congestion Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CivicCard className="p-6 text-center" accentColor="civic">
          <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Congestion Index</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white font-mono">{congestionIndex}%</p>
        </CivicCard>
        <CivicCard className="p-6 text-center" accentColor="success">
          <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Overall Flow</p>
          <p className="text-4xl font-black text-emerald-500 uppercase">{trafficStatus}</p>
        </CivicCard>
        <CivicCard className="p-6 text-center" accentColor="danger">
          <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Active Incidents</p>
          <p className="text-4xl font-black text-rose-500 font-mono">{incidentsCount}</p>
        </CivicCard>
      </div>

      {/* Live Traffic Map Placeholder */}
      <CivicCard className="flex items-center justify-center h-64 bg-slate-100 dark:bg-slate-800/50">
        {/* TODO: embed Google Maps / Waze live traffic tile layer */}
        <div className="text-center text-slate-400">
          <MapPin size={32} className="mx-auto mb-2" />
          <p className="text-sm font-bold">Live Traffic Map</p>
          <p className="text-xs">Google Maps embed with Vizag bounds</p>
        </div>
      </CivicCard>

      {/* Pothole Reports */}
      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Reported Potholes</h2>
        <div className="space-y-3">
          {potholes.map(p => (
            <CivicCard key={p.id} className="flex items-center justify-between p-4" animateIn={false}>
              <div className="flex items-center gap-3">
                <AlertTriangle size={16} className={SEVERITY_COLOR[p.severity]} />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{p.location}</p>
                  <p className="text-xs text-slate-500">{p.reported}</p>
                </div>
              </div>
              <span className={`text-xs font-black uppercase ${SEVERITY_COLOR[p.severity]}`}>{p.severity}</span>
            </CivicCard>
          ))}
        </div>
        {/* TODO: add Report Pothole button (auth-gated) */}
      </section>

      {/* Road Closure Alerts */}
      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Road Closure Alerts</h2>
        <div className="space-y-3">
          {closures.map(c => (
            <CivicCard key={c.id} className="flex items-start gap-4 p-4" animateIn={false}>
              <Construction size={18} className="text-orange-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{c.road}</p>
                <p className="text-xs text-slate-500">{c.reason} · Until {c.until}</p>
              </div>
            </CivicCard>
          ))}
        </div>
      </section>
    </div>
  );
}
