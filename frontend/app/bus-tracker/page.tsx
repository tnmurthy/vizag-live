'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Bus, MapPin, Search } from 'lucide-react';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';

interface TransitArrival {
  id: string;
  type: string;
  route: string;
  station: string;
  eta_minutes: number;
  status: string;
  platform?: string;
}

export default function BusTrackerPage() {
  const { selectedArea } = useArea();
  const [routeQuery, setRouteQuery] = useState('');
  const [arrivals, setArrivals] = useState<TransitArrival[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchArrivals = async () => {
      if (!selectedArea) return;
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/transport/arrivals?area_id=${selectedArea.id}&type=bus`);
        if (!response.ok) throw new Error('Failed to fetch bus arrivals');
        const data = await response.json();
        setArrivals(data);
      } catch (error) {
        console.error('Error fetching bus arrivals:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchArrivals();
  }, [selectedArea]);

  const filteredArrivals = arrivals.filter(arr =>
    arr.route.toLowerCase().includes(routeQuery.toLowerCase()) ||
    arr.id.toLowerCase().includes(routeQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
          <Bus size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Live Bus Tracker</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
            Real-time APSRTC Bus Tracking · {selectedArea?.name || 'All Areas'}
          </p>
        </div>
      </header>

      <CivicCard className="p-6">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search Route Number (e.g. 10K, 38Y)"
            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-sm"
            value={routeQuery}
            onChange={(e) => setRouteQuery(e.target.value)}
          />
        </div>
      </CivicCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <CivicCard className="h-96 flex items-center justify-center border-dashed border-2 border-slate-200 dark:border-slate-800">
            <div className="text-center space-y-2">
              <MapPin size={32} className="mx-auto text-slate-300 animate-bounce" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Map Interface Placeholder</p>
              <p className="text-[10px] text-slate-500 font-medium">GPS location visualization will render here</p>
            </div>
          </CivicCard>
        </div>

        <div>
          <CivicCard className="p-6 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider">Upcoming arrivals</h2>
            {loading ? (
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center py-6">Loading arrivals...</p>
            ) : filteredArrivals.length > 0 ? (
              <div className="space-y-3 animate-in fade-in duration-350">
                {filteredArrivals.map((arr, idx) => (
                  <div key={arr.id || idx} className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="text-xs font-black uppercase">{arr.route}</p>
                      <p className={`text-[10px] font-bold uppercase tracking-wider ${
                        arr.status === 'On-time' ? 'text-emerald-500' : 'text-amber-500'
                      }`}>{arr.status} {arr.platform ? `· ${arr.platform}` : ''}</p>
                    </div>
                    <p className="text-sm font-black">{arr.eta_minutes} mins</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center py-6">Live bus arrivals are not available yet.</p>
            )}
          </CivicCard>
        </div>
      </div>
    </div>
  );
}
