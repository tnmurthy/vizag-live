'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import { useArea } from '@/lib/AreaContext';
import { Camera, Map, Users, Clock, Info, Compass, Ticket, ExternalLink } from 'lucide-react';
import BeachSafetyWidget from '@/components/BeachSafetyWidget';
import { getBackendUrl } from '@/lib/utils';

export default function TourismPage() {
  const { selectedArea } = useArea();
  const [attractions, setAttractions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTourism = async () => {
      setIsLoading(true);
      try {
        const areaId = selectedArea?.id || 'all';
        const res = await fetch(`${getBackendUrl()}/api/v2/civic/tourism/status?area_id=${areaId}`);
        const data = await res.json();
        setAttractions(data);
      } catch (error) {
        console.error('Tourism fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTourism();
  }, [selectedArea]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
            <Camera size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Vizag Explorer</h1>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">Live guide to landmarks, heritage & coast</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Live Status Feed */}
        <div className="lg:col-span-2 space-y-6">
          <section className="space-y-4">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
              <Compass size={14} className="text-amber-500" /> Live Landmark Status
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {isLoading ? (
                [1,2,3,4].map(i => <div key={i} className="h-40 animate-pulse bg-slate-100 rounded-2xl" />)
              ) : attractions.length === 0 ? (
                <p className="text-xs text-slate-500 md:col-span-2">Live status for landmarks is not available yet.</p>
              ) : (
                attractions.map(spot => (
                  <CivicCard key={spot.id} className="group hover:border-amber-200 transition-all bg-white" accentColor="heritage">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-base font-black text-slate-900 dark:text-white uppercase leading-tight">{spot.name}</h3>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{spot.type}</p>
                        </div>
                        <Badge color={spot.status === 'Open' ? 'green' : 'amber'}>{spot.status}</Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                         <div className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                            <p className="text-[8px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1"><Users size={10} /> Crowd</p>
                            <p className={`text-xs font-black uppercase ${
                              spot.crowd_level === 'High' ? 'text-red-500' : spot.crowd_level === 'Moderate' ? 'text-amber-500' : 'text-emerald-500'
                            }`}>{spot.crowd_level}</p>
                         </div>
                         <div className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                            <p className="text-[8px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1"><Clock size={10} /> Wait Time</p>
                            <p className="text-xs font-black text-slate-900 dark:text-white uppercase">{spot.wait_time_minutes} MIN</p>
                         </div>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-slate-50 dark:border-white/5">
                        <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">🕒 {spot.timings}</p>
                        <button className="text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1 hover:underline">
                          <Ticket size={12} /> Book Tickets
                        </button>
                      </div>
                    </div>
                  </CivicCard>
                ))
              )}
            </div>
          </section>

          {/* Araku Weekend Hub */}
          <CivicCard className="bg-gradient-to-br from-emerald-900 to-slate-900 text-white border-none overflow-hidden relative">
             <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
             <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl">🏔️</div>
                   <div>
                      <h2 className="text-xl font-black uppercase tracking-tight">Araku Valley Hub</h2>
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em]">Weekend Gateway Status</p>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Weather</p>
                      <p className="text-2xl font-black">22°C</p>
                      <p className="text-[10px] font-bold text-emerald-400 mt-1 uppercase">Cloudy & Pleasant</p>
                   </div>
                   <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Vistadome Train</p>
                      <p className="text-lg font-black uppercase">WL-12</p>
                      <p className="text-[10px] font-bold text-amber-400 mt-1 uppercase">Limited Availability</p>
                   </div>
                   <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Borra Caves</p>
                      <p className="text-lg font-black uppercase">Normal</p>
                      <p className="text-[10px] font-bold text-emerald-400 mt-1 uppercase">Flow: Smooth</p>
                   </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-white/10">
                   <p className="text-[10px] font-bold text-slate-400 uppercase italic">Latest update: Today 10:00 AM</p>
                   <button className="px-4 py-2 rounded-lg bg-emerald-500 text-white font-black text-[10px] uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center gap-2 shadow-lg">
                      Explore Araku Guide <ExternalLink size={12} />
                   </button>
                </div>
             </div>
          </CivicCard>
        </div>

        {/* Right Column: Coastal & Industrial Alerts */}
        <div className="space-y-6">
          <BeachSafetyWidget />
          
          <CivicCard className="bg-slate-50 dark:bg-white/[0.02] border-dashed border-slate-200 dark:border-white/10">
             <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white mb-4">Quick Resources</h3>
             <div className="space-y-2">
                {[
                  { label: 'Vizag City Tour Map', icon: Map },
                  { label: 'APSTDC Helpline', icon: Info },
                  { label: 'Heritage Walk Schedule', icon: Users }
                ].map(item => (
                  <button key={item.label} className="w-full p-3 rounded-xl bg-white dark:bg-dark-bg border border-slate-100 dark:border-white/10 flex items-center gap-3 hover:border-amber-400 transition-all text-left group">
                    <item.icon size={16} className="text-slate-400 group-hover:text-amber-500" />
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-tight">{item.label}</span>
                  </button>
                ))}
             </div>
          </CivicCard>

          <div className="p-6 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-500/20">
             <h4 className="font-black uppercase tracking-tighter text-xl mb-2 italic">Visit Vizag</h4>
             <p className="text-xs font-medium text-blue-100 leading-relaxed mb-6">
                From the depths of the Kursura Submarine to the peaks of Kailasagiri, explore the Jewel of the East Coast.
             </p>
             <button className="w-full py-3 rounded-xl bg-white text-blue-600 font-black uppercase tracking-widest text-[10px] hover:bg-blue-50 transition-all">
                Download Tourism Guide (PDF)
             </button>
          </div>
        </div>

      </div>
    </div>
  );
}
