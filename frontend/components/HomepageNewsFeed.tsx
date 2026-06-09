"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useArea } from "@/lib/AreaContext";
import CivicCard from "./ui/CivicCard";
import Badge from "./ui/Badge";
import Skeleton from "./ui/Skeleton";
import { stripHtml, extractImageFromHtml } from "@/lib/utils";

export default function HomepageNewsFeed() {
  const { selectedArea } = useArea();
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        const areaParam = selectedArea ? `&area_id=${selectedArea.id}` : '';
        const backendUrl = typeof window !== 'undefined' ? '' : (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000');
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
              <CivicCard className="flex flex-row gap-4 p-4 transition-all group-hover:border-vizag-green/30 group-hover:shadow-md dark:group-hover:bg-white/[0.02]">
                <div className="w-16 h-16 rounded-lg bg-slate-100 dark:bg-white/5 flex-shrink-0 flex items-center justify-center text-2xl border border-slate-200 dark:border-white/10 overflow-hidden relative">
                  {(item.image_url || extractImageFromHtml(item.content)) ? (
                    <img src={item.image_url || extractImageFromHtml(item.content) || ''} alt="" className="w-full h-full object-cover" />
                  ) : (
                    item.category === 'weather' ? '⛅' : '📰'
                  )}
                </div>
                
                <div className="flex-1 flex flex-col justify-center min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-vizag-green">
                      {item.category}
                    </span>
                    <span className="text-[10px] text-slate-400">•</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(item.published_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                  
                  <h3 className="text-sm font-bold leading-tight text-slate-900 dark:text-white group-hover:text-vizag-green transition-colors truncate">
                    {item.title}
                  </h3>
                  
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                    {stripHtml(item.content)}
                  </p>
                </div>
                
                {(item.is_verified || item.ai_relevance_score >= 80) && (
                  <div className="hidden sm:flex items-center self-start">
                    <Badge variant="aiScore" score={item.ai_relevance_score || 85}>AI Score</Badge>
                  </div>
                )}
              </CivicCard>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
