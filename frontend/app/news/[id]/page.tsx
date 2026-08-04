'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Activity, Newspaper, Calendar, Tag } from 'lucide-react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import { stripHtml, extractImageFromHtml, getBackendUrl } from '@/lib/utils';

interface NewsArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  source_url: string;
  image_url: string | null;
  ai_relevance_score: number;
  published_at: string;
  is_verified: boolean;
  area_id: string | null;
}

export default function NewsArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      try {
        const { id } = await params;
        const backendUrl = getBackendUrl();
        // Fetch all news and find the matching article by ID
        const res = await fetch(`${backendUrl}/api/v2/civic/news/feed?min_score=0`);
        if (res.ok) {
          const data = await res.json();
          const found = data.find((item: NewsArticle) => item.id === id);
          setArticle(found || null);
        }
      } catch (error) {
        console.error('Failed to fetch article:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [params]);

  const heroImage = article?.image_url || (article?.content ? extractImageFromHtml(article.content) : null);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <Link href="/news" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-vizag-green transition-colors">
        <ArrowLeft size={16} /> Back to Intelligence Feed
      </Link>

      {loading ? (
        <CivicCard className="p-8 animate-pulse">
          <div className="h-6 w-24 bg-slate-100 dark:bg-slate-800 rounded mb-6" />
          <div className="h-10 w-3/4 bg-slate-100 dark:bg-slate-800 rounded mb-4" />
          <div className="h-10 w-1/2 bg-slate-100 dark:bg-slate-800 rounded mb-8" />
          <div className="h-48 w-full bg-slate-100 dark:bg-slate-800 rounded mb-8" />
          <div className="space-y-3">
            <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded" />
            <div className="h-4 w-5/6 bg-slate-100 dark:bg-slate-800 rounded" />
            <div className="h-4 w-4/6 bg-slate-100 dark:bg-slate-800 rounded" />
          </div>
        </CivicCard>
      ) : article ? (
        <CivicCard className="p-6 md:p-8">
          {/* Category & Date */}
          <div className="flex items-center gap-3 mb-6">
            <Badge color={article.category === 'weather' ? 'amber' : 'blue'}>
              {article.category}
            </Badge>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Calendar size={12} />
              {new Date(article.published_at).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mb-6 text-slate-900 dark:text-white uppercase">
            {article.title}
          </h1>

          {/* Hero Image */}
          {heroImage && (
            <div className="w-full h-64 sm:h-80 rounded-xl overflow-hidden mb-8 border border-slate-100 dark:border-white/10">
              <img src={heroImage} alt={article.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Content */}
          <div className="prose dark:prose-invert max-w-none mb-8">
            <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {stripHtml(article.content)}
            </p>
          </div>

          {/* Meta Footer */}
          <div className="pt-6 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-slate-50 dark:bg-white/5 px-4 py-2 rounded-lg border border-slate-100 dark:border-white/5">
              <Activity size={14} className="text-slate-400" />
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">AI Relevance</p>
              <div className="w-20 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500" style={{ width: `${article.ai_relevance_score || 0}%` }} />
              </div>
              <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400">{article.ai_relevance_score || 0}%</span>
            </div>

            {article.source_url && (
              <a
                href={article.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-white/10 text-white text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-slate-800 dark:hover:bg-white/20 transition-colors"
              >
                Read Source <ExternalLink size={12} />
              </a>
            )}
          </div>
        </CivicCard>
      ) : (
        <CivicCard className="p-16 text-center">
          <Newspaper size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-700" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-2">Article Not Found</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            This article may have been removed or the ID is invalid.
          </p>
          <Link href="/news" className="inline-block mt-6 text-xs font-bold uppercase tracking-widest text-vizag-green hover:underline">
            ← Back to All News
          </Link>
        </CivicCard>
      )}
    </div>
  );
}
