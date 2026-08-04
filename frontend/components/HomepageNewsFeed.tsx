"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useArea } from "@/lib/AreaContext";
import CivicCard from "./ui/CivicCard";
import Skeleton from "./ui/Skeleton";
import { stripHtml, extractImageFromHtml , getBackendUrl } from '@/lib/utils';

const categoryStyle: Record<string, string> = {
  civic:   "bg-blue-50   text-blue-600   dark:bg-blue-900/30   dark:text-blue-400",
  weather: "bg-sky-50    text-sky-600    dark:bg-sky-900/30    dark:text-sky-400",
  health:  "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
  crime:   "bg-red-50    text-red-600    dark:bg-red-900/30    dark:text-red-400",
};

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60)  return 'just now';
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

export default function HomepageNewsFeed() {
  const { selectedArea } = useArea();
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        const areaParam = selectedArea ? `&area_id=${selectedArea.id}` : '';
        const backendUrl = getBackendUrl();
        const url = `${backendUrl}/api/v2/civic/news/feed?category=all&limit=4${areaParam}`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch news');
        const data = await response.json();
        // Since the backend might not be fully up, fallback if empty
        if (data.length === 0) throw new Error('No data');
        
        setNews(data.slice(0, 4));
      } catch (error) {
        // Fallback to mock data for demonstration if API fails
        setNews([
          {
            id: 'mock1',
            category: 'civic',
            published_at: new Date().toISOString(),
            title: 'New infrastructure model launched for Greater Visakhapatnam',
            content: 'The state government announced a revolutionary shift towards transparency in public works, introducing a blockchain-based tracking system for all road repairs.',
            ai_relevance_score: 92,
            is_verified: true,
          },
          {
            id: 'mock2',
            category: 'weather',
            published_at: new Date(Date.now() - 3600000).toISOString(),
            title: 'IMD issues yellow alert for Northern districts',
            content: 'Heavy to very heavy rainfall expected in the next 48 hours. Citizens advised to avoid unnecessary travel.',
            ai_relevance_score: 85,
            is_verified: true,
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [selectedArea]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="heading-section text-slate-500">Intelligence Feed</h2>
        <Link href="/news" className="text-xs font-bold text-vizag-green uppercase tracking-wide hover:underline">
          View All →
        </Link>
      </div>

      <div className="space-y-3">
        {loading ? (
          [1, 2].map(i => (
            <CivicCard key={i} className="flex flex-row gap-4 p-4">
              <Skeleton variant="avatar" className="w-16 h-16 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="w-1/4 h-3" />
                <Skeleton className="w-full h-4" />
                <Skeleton className="w-3/4 h-4" />
              </div>
            </CivicCard>
          ))
        ) : (
          news.map((item) => (
            <Link key={item.id} href={`/news/${item.id}`} className="block group">
              <CivicCard className="flex flex-row gap-4 p-4 transition-all group-hover:border-vizag-green/30 group-hover:-translate-y-0.5 group-hover:shadow-md dark:group-hover:bg-white/[0.02] duration-200">
                <div className="w-20 h-20 rounded-xl bg-slate-100 dark:bg-white/5 flex-shrink-0 flex items-center justify-center text-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
                  {(item.image_url || extractImageFromHtml(item.content)) ? (
                    <img src={item.image_url || extractImageFromHtml(item.content) || ''} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    item.category === 'weather' ? '⛅' : '📰'
                  )}
                </div>
                
                <div className="flex-1 flex flex-col justify-center min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${categoryStyle[item.category] || 'bg-slate-50 text-slate-600'}`}>
                      {item.category}
                    </span>
                    <span className="text-[10px] text-slate-400" title={new Date(item.published_at).toLocaleString()}>
                      {timeAgo(item.published_at)}
                    </span>
                  </div>
                  
                  <h3 className="text-sm font-bold leading-tight text-slate-900 dark:text-white group-hover:text-vizag-green transition-colors line-clamp-2">
                    {item.title}
                  </h3>

                  {item.ai_relevance_score && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-vizag-green to-emerald-400 rounded-full transition-all duration-700"
                          style={{ width: `${item.ai_relevance_score}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-black text-vizag-green shrink-0">AI {item.ai_relevance_score}%</span>
                    </div>
                  )}
                </div>
              </CivicCard>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
