'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { stripHtml, extractImageFromHtml, getBackendUrl } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useArea } from '@/lib/AreaContext';
import { Newspaper, ExternalLink, Activity } from 'lucide-react';

export default function NewsPage() {
  const { selectedArea } = useArea();
  const [news, setNews] = useState<any[]>([]);
  const [activeCat, setActiveCat] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [highImpactOnly, setHighImpactOnly] = useState(false);

  useEffect(() => {
    const fetchNews = async () => {
      setIsLoading(true);
      try {
        const minScore = highImpactOnly ? 80 : 0;
        const areaParam = selectedArea ? `&area_id=${selectedArea.id}` : '';
        const backendUrl = getBackendUrl();
        const url = `${backendUrl}/api/v2/civic/news/feed?category=${activeCat}&min_score=${minScore}${areaParam}`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch news');
        const data = await response.json();
        setNews(data);
      } catch (error) {
        console.error('News fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNews();
  }, [activeCat, selectedArea, highImpactOnly]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Civic Pulse - Vizag News",
    "description": "AI-classified high-impact civic news for Vizag citizens.",
    "url": "https://www.vizag.live/news"
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
            <Newspaper size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">CIVIC PULSE</h1>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">AI-classified updates for {selectedArea?.name || 'Vizag'}</p>
          </div>
        </div>
        
        <div className="flex flex-col md:items-end gap-4 self-start md:self-auto">
           <div className="flex flex-wrap gap-2">
              {['all', 'civic', 'weather', 'jobs', 'politics'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCat(cat)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                    activeCat === cat 
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm' 
                      : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
           </div>
           
           {/* Accuracy/Impact Filter */}
           <label className="flex items-center gap-2 cursor-pointer group bg-slate-50 dark:bg-white/5 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-white/5 transition-colors hover:bg-slate-100 dark:hover:bg-white/10">
              <input 
                type="checkbox" 
                checked={highImpactOnly} 
                onChange={(e) => setHighImpactOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-white/10 dark:bg-slate-800"
              />
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-1">
                High Impact Only <Badge variant="aiScore" score={80} className="scale-75 origin-left mb-0">80+</Badge>
              </span>
           </label>
        </div>
      </header>

      {/* Featured News */}
      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
          [1, 2, 3].map(i => (
            <CivicCard key={i} className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-full md:w-48 h-48 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse shrink-0" />
                <div className="flex-grow space-y-4 w-full">
                  <div className="h-4 w-24 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                  <div className="h-8 w-3/4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                  <div className="h-16 w-full bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                </div>
              </div>
            </CivicCard>
          ))
        ) : news.length > 0 ? news.map(item => (
          <CivicCard 
            key={item.id} 
            className="p-6 md:p-8 flex flex-col md:flex-row gap-6 md:gap-8 items-start group hover:border-blue-400 dark:hover:border-blue-500/50 transition-all cursor-pointer" 
            accentColor={item.category === 'weather' ? 'alert' : 'civic'}
          >
            <div className="w-full md:w-48 h-48 rounded-xl bg-slate-50 dark:bg-slate-800 shrink-0 overflow-hidden border border-slate-100 dark:border-white/10 flex items-center justify-center text-5xl relative">
               {(item.image_url || extractImageFromHtml(item.content)) ? (
                 <img src={item.image_url || extractImageFromHtml(item.content) || ''} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="" />
               ) : (
                 <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center text-slate-300 dark:text-slate-700">
                   <Newspaper size={48} />
                 </div>
               )}
            </div>
            
            <div className="flex-grow space-y-4 w-full">
              <div className="flex flex-wrap gap-2 justify-between items-start">
                <div className="flex items-center gap-3">
                  <Badge color={item.category === 'weather' ? 'amber' : 'blue'}>
                    {item.category}
                  </Badge>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    {new Date(item.published_at).toLocaleDateString()}
                  </span>
                </div>
                {(item.is_verified || item.ai_relevance_score > 80) && (
                  <Badge color="green" className="flex items-center gap-1.5 px-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-live" />
                    Verified Pulse
                  </Badge>
                )}
              </div>
              
              <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-slate-900 dark:text-white uppercase group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {item.title}
              </h2>
              
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed tracking-tight line-clamp-3">
                {stripHtml(item.content)}
              </p>
              
              <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 dark:border-white/10">
                <div className="flex items-center gap-3 bg-slate-50 dark:bg-white/5 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-white/5">
                  <Activity size={14} className="text-slate-400" />
                  <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">AI Relevance</p>
                  <div className="w-16 sm:w-24 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${item.ai_relevance_score || 0}%` }} />
                  </div>
                  <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400">{item.ai_relevance_score || 0}%</span>
                </div>
                <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 uppercase tracking-widest transition-colors ml-auto group/link">
                  Source Link <ExternalLink size={12} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            </div>
          </CivicCard>
        )) : (
          <CivicCard className="p-16 text-center text-slate-400 dark:text-slate-500 italic bg-transparent border-dashed border-slate-200 dark:border-slate-800 shadow-none">
            No live updates found for this category or region.
          </CivicCard>
        )}
      </div>

      <CivicCard className="p-8 text-center bg-slate-50 dark:bg-white/[0.02] border-dashed border-slate-200 dark:border-white/10 shadow-none">
        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center justify-center gap-2">
          <Activity size={14} /> News is aggregated from 45+ verified regional sources and classified for citizen relevance.
        </p>
      </CivicCard>
    </div>
  );
}
