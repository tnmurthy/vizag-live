'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import CivicCard from "@/components/ui/CivicCard";
import Link from "next/link";
import { useArea } from '@/lib/AreaContext';
import { useLocale } from '@/lib/LocaleContext';
import RegionSelector from '@/components/RegionSelector';
import AlertBanner from '@/components/AlertBanner';
import HeroPulseBar from '@/components/HeroPulseBar';
import StoriesBar from '@/components/StoriesBar';
import QuickAccessGrid from '@/components/QuickAccessGrid';
import DailyEssentialsStrip from '@/components/DailyEssentialsStrip';
import HomepageNewsFeed from '@/components/HomepageNewsFeed';
import CitizenPollWidget from '@/components/CitizenPollWidget';
import MeeSevaWidget from '@/components/MeeSevaWidget';
import HealthcareWidget from '@/components/HealthcareWidget';
import SponsorSlot from '@/components/SponsorSlot';
import { Map, MapPin, ChevronDown, ChevronUp, User } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';
// Type-only import: erased at compile time, so Leaflet stays out of the server bundle.
import type { MapPoint } from '@/components/CivicMap';

// Dynamic import for the Leaflet map to prevent SSR errors
const CivicMap = dynamic(() => import('@/components/CivicMap'), {
  ssr: false,
  loading: () => <div className="h-64 bg-slate-100 dark:bg-white/5 animate-pulse rounded-xl" />
});

interface Official { name: string; role: string; }

export default function Home() {
  const { selectedArea } = useArea();
  const { t } = useLocale();
  const [showSelector, setShowSelector] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [localOfficial, setLocalOfficial] = useState<Official | null>(null);
  const [mapPoints, setMapPoints] = useState<MapPoint[]>([]);

  // Fetch local MLA / official for the selected area
  useEffect(() => {
    if (!selectedArea?.id) return;
    fetch(`${getBackendUrl()}/api/v2/civic/officials?area_id=${selectedArea.id}`)
      .then(r => r.ok ? r.json() : [])
      .then((data: Official[]) => { if (data.length > 0) setLocalOfficial(data[0]); })
      .catch(() => {});
  }, [selectedArea?.id]);

  // Fetch live citizen reports to populate the civic map
  useEffect(() => {
    const areaParam = selectedArea?.id ? `?area_id=${selectedArea.id}` : '';
    fetch(`${getBackendUrl()}/api/v2/civic/reports${areaParam}`)
      .then(r => r.ok ? r.json() : [])
      .then((data: Array<{ id: string; latitude?: number; longitude?: number; title: string; category: string }>) => {
        const points: MapPoint[] = data
          .filter(r => r.latitude && r.longitude)
          .slice(0, 20)
          .map(r => ({
            id: r.id,
            lat: r.latitude!,
            lng: r.longitude!,
            title: r.title,
            type: r.category?.toLowerCase() ?? 'report',
          }));
        setMapPoints(points);
      })
      .catch(() => {});
  }, [selectedArea?.id]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Vizag.live",
    "url": "https://www.vizag.live",
    "description": "Hyperlocal intelligence dashboard for Vizag citizens.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://www.vizag.live/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="sr-only">Vizag.live - Hyperlocal Civic Intelligence Dashboard for Visakhapatnam</h1>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* Region Context Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-dark-bg p-3 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-live" />
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {t("now_viewing")}: <span className="text-slate-900 dark:text-white">{selectedArea ? `${selectedArea.name}, ${selectedArea.parent}` : 'Vizag (State)'}</span>
          </p>
        </div>
        <button 
          onClick={() => setShowSelector(true)}
          className="text-[10px] font-black uppercase tracking-widest text-vizag-green hover:underline flex items-center gap-1"
        >
          <MapPin size={12} /> {t("select_area")}
        </button>
      </div>

      {showSelector && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="animate-in zoom-in-95 duration-200 w-full max-w-md">
            <RegionSelector onClose={() => setShowSelector(false)} />
          </div>
        </div>
      )}

      {/* Hero Section */}
      <HeroPulseBar />
      <StoriesBar />
      <AlertBanner />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 isolate">
        
        {/* Left Column (Primary Content) - 8 cols */}
        <div className="lg:col-span-8 space-y-8 isolate">
          <QuickAccessGrid />
          <DailyEssentialsStrip />
          <HomepageNewsFeed />
        </div>

        {/* Right Column (Contextual Content) - 4 cols */}
        <div className="lg:col-span-4 space-y-6 isolate">
          
          {/* Your Area Consolidated Widget */}
          <CivicCard title={t("your_ward_updates")} accentColor="civic" className="bg-slate-50/50 dark:bg-white/[0.02]">
            <div className="flex items-center gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-white/5">
              <div className="w-12 h-12 shrink-0 rounded-full bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                <User size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {localOfficial?.name ?? '—'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5">
                  {localOfficial?.role ?? 'Official'} • {selectedArea?.name ?? 'Local'}
                </p>
              </div>
            </div>
            
            <div className="mb-4">
               <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">{t("local_sentiment")}</h4>
               <CitizenPollWidget />
            </div>
            
            <Link href={`/${selectedArea?.slug || 'visakhapatnam'}`} className="block text-center w-full py-2.5 rounded-lg bg-slate-900 dark:bg-white/10 text-white text-xs font-bold uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-white/20 transition-colors">
              {t("full_district_dashboard")}
            </Link>
          </CivicCard>

          {/* Expandable Civic Map */}
          <CivicCard className="overflow-hidden p-0 sm:p-0">
             <button 
               onClick={() => setShowMap(!showMap)}
               className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
             >
               <div className="flex items-center gap-3">
                 <Map className="text-vizag-green" size={20} />
                 <span className="font-bold text-sm">{t("interactive_civic_map")}</span>
               </div>
               {showMap ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
             </button>
             
             {showMap && (
               <div className="h-64 sm:h-80 w-full animate-in slide-in-from-top-4 duration-300">
                 <CivicMap points={mapPoints} />
               </div>
             )}
          </CivicCard>

          <MeeSevaWidget />
          <HealthcareWidget />
          <SponsorSlot slot="home_sidebar" />
          
        </div>
      </div>

    </div>
  );
}
