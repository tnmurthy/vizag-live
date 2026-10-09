'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useArea } from '@/lib/AreaContext';
import { Train, Bus, Info, ArrowRight, Navigation2, CreditCard, AlertCircle } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';

export default function TransportPage() {
  const { selectedArea } = useArea();
  const [arrivals, setArrivals] = useState<any[]>([]);
  const [activeMode, setActiveTab] = useState('train');

  useEffect(() => {
    const fetchArrivals = async () => {
      if (!selectedArea) return;
      try {
        const backendUrl = getBackendUrl();
        // Need to fetch both train and bus, or just fetch all
        const resTrain = await fetch(`${backendUrl}/api/v2/civic/transport/arrivals?area_id=${selectedArea.id}&type=train`);
        const resBus = await fetch(`${backendUrl}/api/v2/civic/transport/arrivals?area_id=${selectedArea.id}&type=bus`);
        
        let allArrivals: any[] = [];
        if (resTrain.ok) {
          const trainData = await resTrain.json();
          allArrivals = [...allArrivals, ...trainData];
        }
        if (resBus.ok) {
          const busData = await resBus.json();
          allArrivals = [...allArrivals, ...busData];
        }
        
        setArrivals(allArrivals);
      } catch (error) {
        console.error('Error fetching transit arrivals:', error);
      }
    };

    fetchArrivals();
  }, [selectedArea]);

  const filtered = arrivals.filter(a => a.type === activeMode);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
            <Train size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">TRANSIT BOARD</h1>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">Live arrivals for {selectedArea?.name || 'Vizag'}</p>
          </div>
        </div>
        
        <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/10 self-start md:self-auto">
          <button 
            onClick={() => setActiveTab('train')}
            className={`px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
              activeMode === 'train' 
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10' 
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Train size={14} /> Train
          </button>
          <button 
            onClick={() => setActiveTab('bus')}
            className={`px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
              activeMode === 'bus' 
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10' 
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Bus size={14} /> Bus
          </button>
        </div>
      </header>

      {/* Arrival Board */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-6">Live arrivals are not available yet.</p>
        )}
        {filtered.map(arrival => (
          <CivicCard 
            key={arrival.id} 
            className="p-4 sm:p-6 group transition-all" 
            accentColor={arrival.type === 'train' ? "civic" : "alert"}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 sm:gap-6">
              <div className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-xl flex flex-col items-center justify-center shadow-sm ${
                arrival.type === 'train' ? 'bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 text-blue-600 dark:text-blue-400' : 'bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 text-amber-600 dark:text-amber-400'
              }`}>
                {arrival.type === 'train' ? <Train size={24} /> : <Bus size={24} />}
                <span className="text-[9px] font-black uppercase tracking-widest mt-1">{arrival.route.split(' ')[0]}</span>
              </div>
              
              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white uppercase leading-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{arrival.station}</h3>
                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-widest">Platform {arrival.platform} • {arrival.route}</p>
              </div>
            </div>

            <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center w-full sm:w-auto bg-slate-50 dark:bg-white/5 sm:bg-transparent sm:dark:bg-transparent p-3 sm:p-0 rounded-xl">
              <div className="flex items-center gap-2">
                {arrival.status === 'On-time' && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-live" />}
                <Badge color={arrival.status === 'Delayed' ? 'red' : 'green'} className="mb-0 sm:mb-1">
                  {arrival.status}
                </Badge>
              </div>
              <p className="text-3xl sm:text-4xl font-black font-mono tracking-tighter text-slate-900 dark:text-white">
                {arrival.eta}<span className="text-xs sm:text-sm ml-1 text-slate-500 dark:text-slate-400">MIN</span>
              </p>
            </div>
              </div>
          </CivicCard>
        ))}
      </div>

      {/* Network Map / Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
        <CivicCard title="Service Alerts" accentColor="civic" className="bg-slate-50/50 dark:bg-white/[0.02]">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
            <Info size={18} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="text-[11px] sm:text-xs font-bold text-blue-800 dark:text-blue-300 leading-relaxed uppercase tracking-widest">
              Route 10K running every 15m. Heavy traffic near NAD Junction affecting 38Y ETAs.
            </p>
          </div>
        </CivicCard>
        
        <CivicCard title="Quick Links" className="bg-slate-50/50 dark:bg-white/[0.02]">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Route Map', icon: Navigation2 }, 
              { label: 'Fare Calculator', icon: CreditCard }, 
              { label: 'Monthly Pass', icon: ArrowRight }, 
              { label: 'Complaint', icon: AlertCircle }
            ].map(link => (
              <Button key={link.label} variant="secondary" size="sm" className="justify-start px-3">
                <link.icon size={14} className="mr-2" />
                {link.label}
              </Button>
            ))}
          </div>
        </CivicCard>
      </div>
    </div>
  );
}
