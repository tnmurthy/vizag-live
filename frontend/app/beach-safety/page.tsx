'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Waves, AlertTriangle, Users, Wind } from 'lucide-react';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';
import DataUnavailable from '@/components/ui/DataUnavailable';

const FLAG_COLORS: Record<string, { bg: string; label: string }> = {
  green:  { bg: 'bg-emerald-500', label: 'Safe — Green Flag' },
  yellow: { bg: 'bg-yellow-400',  label: 'Caution — Yellow Flag' },
  red:    { bg: 'bg-red-500',     label: 'Danger — Red Flag' },
};

export default function BeachSafetyPage() {
  const { selectedArea } = useArea();
  const [beaches, setBeaches] = useState<any[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchSafetyData = async () => {
      if (!selectedArea) return;
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/coastal/safety?area_id=${selectedArea.id}`);
        if (!response.ok) throw new Error('Failed to fetch coastal safety data');
        const data = await response.json();
        // Keep whatever the source says, including "nothing". No placeholder
        // beaches: a made-up flag is worse than no flag.
        setBeaches(Array.isArray(data) ? data : []);
        setSelectedIdx(0);
      } catch (error) {
        console.error('Error fetching coastal safety:', error);
        setBeaches([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSafetyData();
  }, [selectedArea]);

  const activeBeach = beaches[selectedIdx];

  if (!activeBeach) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
        <header className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-500 shrink-0">
            <Waves size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Beach Safety</h1>
          </div>
        </header>
        {!loading && (
          <DataUnavailable
            what="Beach safety conditions"
            hint="Swim only at lifeguarded beaches and follow the flags posted on site."
          />
        )}
      </div>
    );
  }

  const flagKey = (activeBeach.flag_color || 'yellow').toLowerCase();
  const flagInfo = FLAG_COLORS[flagKey] || FLAG_COLORS.yellow;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-500 shrink-0">
          <Waves size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Beach Safety</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Live conditions for {activeBeach.name}
          </p>
        </div>
      </header>

      {/* Flag Status + Wave Height */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CivicCard variant="glass" accentColor="civic" className="flex flex-col items-center justify-center text-center p-8">
          <div className={`w-20 h-20 rounded-full ${flagInfo.bg} flex items-center justify-center mb-4 shadow-lg`}>
            <Waves size={36} className="text-white" />
          </div>
          <p className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">{flagInfo.label}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-2">
            Wave height: <strong>{activeBeach.wave_height_m} m</strong>
          </p>
        </CivicCard>

        {/* Lifeguard & Rip Current Status */}
        <div className="space-y-4">
          <CivicCard title="Tide Information" accentColor="success" variant="default">
            <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
              <p>Current Tide: <strong className="text-slate-900 dark:text-white">{activeBeach.current_tide}</strong></p>
              <p>Next High Tide: <strong className="text-slate-900 dark:text-white">{activeBeach.next_high_tide}</strong></p>
            </div>
          </CivicCard>

          <CivicCard title="Safety Advisory" accentColor="alert" variant="default">
            <div className="flex items-center gap-3">
              <AlertTriangle size={20} className={activeBeach.warning_message ? 'text-red-500' : 'text-emerald-500'} />
              <span className="font-bold text-slate-900 dark:text-white text-xs leading-normal">
                {activeBeach.warning_message || 'Safe conditions — swim only in lifeguarded zones.'}
              </span>
            </div>
          </CivicCard>
        </div>
      </div>

      {/* Beach Selector */}
      <section className="space-y-4 pt-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Select Beach Location</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {beaches.map((b, idx) => {
            const bFlagKey = (b.flag_color || 'yellow').toLowerCase();
            const bFlagColor = FLAG_COLORS[bFlagKey] || FLAG_COLORS.yellow;
            return (
              <div
                key={b.id || idx}
                onClick={() => setSelectedIdx(idx)}
                className={`cursor-pointer rounded-xl transition-all duration-200 ${
                  selectedIdx === idx ? 'ring-2 ring-cyan-500' : 'opacity-80 hover:opacity-100'
                }`}
              >
                <CivicCard className="flex items-center justify-between p-4" animateIn={false}>
                  <div className="flex items-center gap-3">
                    <Wind size={16} className="text-cyan-500" />
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{b.name}</span>
                  </div>
                  <span className={`w-2.5 h-2.5 rounded-full ${bFlagColor.bg}`} />
                </CivicCard>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
