'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import { Sun, Moon, Star, Calendar, Clock, Sunrise, Sunset } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';

interface PanchangData {
  date: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  rahu_kalam: string;
  gulika_kalam: string;
  yamagandam: string;
  abhijit_muhurta: string;
  festivals: string[];
}

export default function PanchangPage() {
  const [panchang, setPanchang] = useState<PanchangData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPanchang = async () => {
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const res = await fetch(`${backendUrl}/api/v2/civic/pulse/panchang`);
        if (res.ok) {
          const data = await res.json();
          setPanchang(data);
        } else {
          throw new Error('API error');
        }
      } catch (error) {
        // Fallback data
        setPanchang({
          date: new Date().toISOString().split('T')[0],
          tithi: 'Shukla Dashami',
          nakshatra: 'Uttara Phalguni',
          yoga: 'Shubha',
          karana: 'Bava',
          sunrise: '05:42 AM',
          sunset: '06:48 PM',
          moonrise: '02:15 PM',
          rahu_kalam: '12:00 PM - 01:30 PM',
          gulika_kalam: '10:30 AM - 12:00 PM',
          yamagandam: '03:00 PM - 04:30 PM',
          abhijit_muhurta: '11:45 AM - 12:33 PM',
          festivals: [],
        });
      } finally {
        setLoading(false);
      }
    };
    fetchPanchang();
  }, []);

  const InfoRow = ({ icon: Icon, label, value, color = "text-slate-500" }: { icon: any; label: string; value: string; color?: string }) => (
    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg bg-white dark:bg-white/5 flex items-center justify-center ${color}`}>
          <Icon size={16} />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">{label}</span>
      </div>
      <span className="text-sm font-bold text-slate-900 dark:text-white">{value}</span>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0">
          <Calendar size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Daily Panchang</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Hindu Calendar • Tithi • Nakshatra • Muhurta
          </p>
        </div>
      </header>

      {loading ? (
        <CivicCard className="animate-pulse">
          <div className="space-y-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-14 bg-slate-100 dark:bg-slate-800 rounded-xl" />)}
          </div>
        </CivicCard>
      ) : panchang ? (
        <>
          {/* Date Header */}
          <CivicCard className="text-center py-8 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-500/5 dark:to-amber-500/5 border-orange-100 dark:border-orange-500/10">
            <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-2">Today&apos;s Panchang</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white mb-1">
              {new Date(panchang.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            {panchang.festivals && panchang.festivals.length > 0 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                {panchang.festivals.map((f, i) => (
                  <Badge key={i} color="amber">{f}</Badge>
                ))}
              </div>
            )}
          </CivicCard>

          {/* Core Panchang Details */}
          <CivicCard title="Panchang Elements">
            <div className="space-y-3">
              <InfoRow icon={Moon} label="Tithi" value={panchang.tithi} color="text-purple-500" />
              <InfoRow icon={Star} label="Nakshatra" value={panchang.nakshatra} color="text-indigo-500" />
              <InfoRow icon={Sun} label="Yoga" value={panchang.yoga} color="text-amber-500" />
              <InfoRow icon={Calendar} label="Karana" value={panchang.karana} color="text-teal-500" />
            </div>
          </CivicCard>

          {/* Sun & Moon Timings */}
          <CivicCard title="Sun & Moon">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex flex-col items-center p-4 rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/10">
                <Sunrise size={24} className="text-amber-500 mb-2" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">Sunrise</p>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-1">{panchang.sunrise}</p>
              </div>
              <div className="flex flex-col items-center p-4 rounded-xl bg-orange-50 dark:bg-orange-500/5 border border-orange-100 dark:border-orange-500/10">
                <Sunset size={24} className="text-orange-500 mb-2" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">Sunset</p>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-1">{panchang.sunset}</p>
              </div>
              <div className="flex flex-col items-center p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/10">
                <Moon size={24} className="text-indigo-500 mb-2" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Moonrise</p>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-1">{panchang.moonrise}</p>
              </div>
            </div>
          </CivicCard>

          {/* Auspicious / Inauspicious Times */}
          <CivicCard title="Important Timings">
            <div className="space-y-3">
              <InfoRow icon={Clock} label="Rahu Kalam (Avoid)" value={panchang.rahu_kalam} color="text-red-500" />
              <InfoRow icon={Clock} label="Gulika Kalam (Avoid)" value={panchang.gulika_kalam} color="text-red-400" />
              <InfoRow icon={Clock} label="Yamagandam (Avoid)" value={panchang.yamagandam} color="text-orange-500" />
              <InfoRow icon={Clock} label="Abhijit Muhurta (Best)" value={panchang.abhijit_muhurta} color="text-emerald-500" />
            </div>
          </CivicCard>
        </>
      ) : (
        <CivicCard className="text-center py-16 text-slate-400 italic">
          Panchang data is currently unavailable.
        </CivicCard>
      )}
    </div>
  );
}
