'use client';

import { useState } from 'react';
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
import BudgetWidget from '@/components/BudgetWidget';
import ODOPWidget from '@/components/ODOPWidget';
import PanchangWidget from '@/components/PanchangWidget';
import { Map, MapPin, ChevronDown, ChevronUp, User } from 'lucide-react';
import Button from '@/components/ui/Button';

// Dynamic import for the Leaflet map to prevent SSR errors
const CivicMap = dynamic(() => import('@/components/CivicMap'), { 
  ssr: false,
  loading: () => <div className="h-64 bg-slate-100 dark:bg-white/5 animate-pulse rounded-xl" />
});

export default function Home() {
  const { selectedArea } = useArea();
  const { t } = useLocale();
  const [showSelector, setShowSelector] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Telangana.live",
    "url": "https://telangana.live",
    "description": "Hyperlocal intelligence dashboard for Telangana citizens.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://telangana.live/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* Region Context Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-dark-bg p-3 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-live" />
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Now Viewing: <span className="text-slate-900 dark:text-white">{selectedArea ? `${selectedArea.name}, ${selectedArea.parent}` : 'Telangana (State)'}</span>
          </p>
        </div>
        <button 
          onClick={() => setShowSelector(true)}
          className="text-[10px] font-black uppercase tracking-widest text-telangana-green hover:underline flex items-center gap-1"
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        
        {/* Left Column (Primary Content) - 8 cols */}
        <div className="lg:col-span-8 space-y-8">
          <QuickAccessGrid />
          <DailyEssentialsStrip />
          <HomepageNewsFeed />
        </div>

        {/* Right Column (Contextual Content) - 4 cols */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Your Area Consolidated Widget */}
          <CivicCard title="Your Ward Updates" accentColor="civic" className="bg-slate-50/50 dark:bg-white/[0.02]">
            <div className="flex items-center gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-white/5">
              <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                <User size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">M. Raghunandan</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5">MLA • {selectedArea?.name || 'Local'}</p>
              </div>
            </div>
            
            <div className="mb-4">
               <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Local Sentiment</h4>
               <CitizenPollWidget />
            </div>
            
            <Link href={`/${selectedArea?.slug || 'hyderabad'}`} className="block text-center w-full py-2.5 rounded-lg bg-slate-900 dark:bg-white/10 text-white text-xs font-bold uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-white/20 transition-colors">
              Full District Dashboard
            </Link>
          </CivicCard>

          {/* Expandable Civic Map */}
          <CivicCard className="overflow-hidden p-0 sm:p-0">
             <button 
               onClick={() => setShowMap(!showMap)}
               className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
             >
               <div className="flex items-center gap-3">
                 <Map className="text-telangana-green" size={20} />
                 <span className="font-bold text-sm">Interactive Civic Map</span>
               </div>
               {showMap ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
             </button>
             
             {showMap && (
               <div className="h-64 sm:h-80 w-full animate-in slide-in-from-top-4 duration-300">
                 <CivicMap points={[
                    { id: '1', lat: 17.4326, lng: 78.4071, title: 'Jubilee Hills Mee Seva', type: 'meeseva' },
                    { id: '2', lat: 17.4165, lng: 78.4446, title: 'Ward 95 Drainage Work', type: 'work' },
                 ]} />
               </div>
             )}
          </CivicCard>

          <MeeSevaWidget />
          <HealthcareWidget />
          
        </div>
      </div>

      {/* Progressive Disclosure for secondary widgets */}
      <div className="pt-8 mt-8 border-t border-slate-200 dark:border-white/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-black tracking-tight">Explore More Services</h2>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowMore(!showMore)}
            rightIcon={showMore ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
          >
            {showMore ? "Show Less" : "Show All"}
          </Button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <PanchangWidget />
          {showMore && (
            <>
              <div className="animate-in fade-in duration-500"><BudgetWidget /></div>
              <div className="animate-in fade-in duration-500 delay-75"><ODOPWidget /></div>
            </>
          )}
        </div>
      </div>

    </div>
  );
}
