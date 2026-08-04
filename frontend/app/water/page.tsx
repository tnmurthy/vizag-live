'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Stat from '@/components/ui/Stat';
import Badge from '@/components/ui/Badge';
import { useArea } from '@/lib/AreaContext';
import { Droplets, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';

export default function WaterPage() {
  const { selectedArea } = useArea();
  const [nextSupply, setNextSupply] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    const fetchWaterSchedule = async () => {
      if (!selectedArea) return;
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/water/next?area_id=${selectedArea.id}`);
        if (!response.ok) throw new Error('Failed to fetch water schedule');
        const data = await response.json();
        
        if (data) {
          // data format assumed from WaterWindow model: start_time, duration_hours, status
          setNextSupply({
            start: new Date(data.start_time),
            duration: data.duration_hours * 60, // in minutes
            status: data.status
          });
        }
      } catch (error) {
        console.error('Error fetching water schedule:', error);
      }
    };

    fetchWaterSchedule();
  }, [selectedArea]);

  useEffect(() => {
    if (!nextSupply) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = nextSupply.start.getTime() - now;

      if (distance < 0) {
        setTimeLeft('ACTIVE NOW');
        return;
      }

      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(timer);
  }, [nextSupply]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
          <Droplets size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Water Supply</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">Real-time scheduling for {selectedArea?.name || 'your area'}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {/* Countdown Card */}
        <CivicCard 
          variant="glass" 
          accentColor="civic"
          className="flex flex-col items-center justify-center text-center p-8 lg:p-10"
        >
          <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6 animate-pulse-slow">
            <Clock size={32} strokeWidth={2.5} />
          </div>
          
          <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">Next Supply In</p>
          <p className="text-4xl sm:text-5xl font-black font-mono tracking-tighter text-slate-900 dark:text-white mb-6">
            {timeLeft || '--h --m --s'}
          </p>
          
          <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 w-full border border-slate-100 dark:border-white/10">
            <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">Today, {nextSupply?.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Duration: 2 Hours</p>
          </div>
        </CivicCard>

        {/* Status Card */}
        <div className="space-y-6">
          <CivicCard title="Supply Status" accentColor="success" variant="default">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 shrink-0 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">System Normal</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">No major pipeline leaks reported in your zone.</p>
              </div>
            </div>
          </CivicCard>

          <CivicCard title="Reservoir Level" variant="default">
            <div className="space-y-3">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-slate-500 dark:text-slate-400">Osman Sagar</span>
                <span className="text-blue-600 dark:text-blue-400">82%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-400 to-blue-600 dark:from-blue-500 dark:to-blue-400 transition-all duration-1000 ease-out" style={{ width: '82%' }} />
              </div>
            </div>
          </CivicCard>
        </div>
      </div>

      {/* Weekly Schedule */}
      <section className="space-y-4 pt-4">
        <h2 className="heading-section text-slate-500">Weekly Schedule</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
            <CivicCard key={day} className="flex flex-row items-center justify-between p-4" animateIn={false}>
              <span className="font-bold text-sm text-slate-900 dark:text-white w-12">{day}</span>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-right sm:text-left">
                <span className="text-xs sm:text-sm font-mono text-slate-600 dark:text-slate-300 font-bold">06:00 AM - 08:00 AM</span>
                <div className="flex justify-end">
                  {i % 2 === 0 ? (
                    <Badge color="green">Confirmed</Badge>
                  ) : (
                    <Badge color="slate">Tentative</Badge>
                  )}
                </div>
              </div>
            </CivicCard>
          ))}
        </div>
      </section>
    </div>
  );
}

