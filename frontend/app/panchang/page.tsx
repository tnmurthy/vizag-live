'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import {
  Sun,
  Moon,
  Star,
  Calendar,
  Clock,
  Sunrise,
  Sunset,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Loader2,
} from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';
import { computePanchang } from '@/lib/panchang';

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

interface AstrologerResponse {
  decision: 'Yes' | 'No' | 'Wait' | 'Consult Pandit';
  explanation: string;
  note?: string;
}

const QUICK_QUERIES = [
  'Is today a good day to buy a vehicle?',
  'Is today auspicious for Griha Pravesh?',
  'When is the best time to start new work today?',
  'Is today suitable for traveling south?',
  'What timings should I avoid for Rahu Kalam today?',
];

const DIVINE_QUOTES = [
  'Consulting celestial ephemeris for Visakhapatnam...',
  'Aligning Tithi, Nakshatra, and Muhurta...',
  'Evaluating Rahu Kalam and Abhijit Muhurta intervals...',
  'Cross-referencing astrological conditions for your query...',
];

export default function PanchangPage() {
  const [panchang, setPanchang] = useState<PanchangData | null>(null);
  const [loading, setLoading] = useState(true);

  // AI Astrologer state
  const [query, setQuery] = useState('');
  const [queryResult, setQueryResult] = useState<AstrologerResponse | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [loadingQuote, setLoadingQuote] = useState('');

  useEffect(() => {
    const fetchPanchang = async () => {
      setLoading(true);
      try {
        let res: Response | null = null;
        const backendUrl = getBackendUrl();
        // If external backend is explicitly configured and not localhost, try it
        if (backendUrl && !backendUrl.includes('localhost')) {
          try {
            res = await fetch(`${backendUrl}/api/v2/civic/pulse/panchang`);
          } catch {
            res = null;
          }
        }
        // Fall back to Next.js native API route
        if (!res || !res.ok) {
          res = await fetch('/api/v2/civic/pulse/panchang');
        }

        if (res && res.ok) {
          const data = await res.json();
          setPanchang(data);
        } else {
          // Client-side astronomical calculation fallback
          setPanchang(computePanchang());
        }
      } catch {
        // Fall back to deterministic client-side calculation
        setPanchang(computePanchang());
      } finally {
        setLoading(false);
      }
    };
    fetchPanchang();
  }, []);

  const handleQuerySubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanQuery = query.trim();
    if (!cleanQuery || isQuerying) return;

    setIsQuerying(true);
    setQueryResult(null);
    setLoadingQuote(DIVINE_QUOTES[Math.floor(Math.random() * DIVINE_QUOTES.length)]);

    const quoteTimer = setInterval(() => {
      setLoadingQuote((prev) => {
        const nextIdx = (DIVINE_QUOTES.indexOf(prev) + 1) % DIVINE_QUOTES.length;
        return DIVINE_QUOTES[nextIdx];
      });
    }, 2500);

    try {
      const res = await fetch('/api/v2/civic/pulse/panchang/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cleanQuery }),
      });

      if (res.ok) {
        const data = await res.json();
        setQueryResult(data);
      } else {
        setQueryResult({
          decision: 'Consult Pandit',
          explanation: 'Unable to reach the celestial advisor. Please refer to today’s ephemeris timings above.',
        });
      }
    } catch {
      setQueryResult({
        decision: 'Consult Pandit',
        explanation: 'Network connectivity issue. Please refer to the calculated Rahu Kalam and Abhijit Muhurta above.',
      });
    } finally {
      clearInterval(quoteTimer);
      setIsQuerying(false);
    }
  };

  const handleQuickSelect = (q: string) => {
    setQuery(q);
  };

  const InfoRow = ({
    icon: Icon,
    label,
    value,
    color = 'text-slate-500',
  }: {
    icon: any;
    label: string;
    value: string;
    color?: string;
  }) => (
    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg bg-white dark:bg-white/5 flex items-center justify-center ${color}`}>
          <Icon size={16} />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {label}
        </span>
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
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">
            Daily Panchang
          </h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Visakhapatnam Ephemeris • Tithi • Nakshatra • Muhurta
          </p>
        </div>
      </header>

      {loading ? (
        <CivicCard className="animate-pulse">
          <div className="space-y-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-14 bg-slate-100 dark:bg-slate-800 rounded-xl" />
            ))}
          </div>
        </CivicCard>
      ) : panchang ? (
        <>
          {/* Date Header */}
          <CivicCard className="text-center py-8 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-500/5 dark:to-amber-500/5 border-orange-100 dark:border-orange-500/10">
            <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-2">
              Today&apos;s Panchang (Visakhapatnam)
            </p>
            <p className="text-3xl font-black text-slate-900 dark:text-white mb-1">
              {new Date(panchang.date).toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
            {panchang.festivals && panchang.festivals.length > 0 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                {panchang.festivals.map((f, i) => (
                  <Badge key={i} color="amber">
                    {f}
                  </Badge>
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

          {/* Ask the Astrologer AI */}
          <CivicCard className="border-amber-200/50 dark:border-amber-500/20 bg-gradient-to-br from-amber-50/50 via-white to-orange-50/30 dark:from-amber-950/20 dark:via-slate-900 dark:to-orange-950/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
                  Ask Astrologer AI
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Muhurta guidance evaluated against today&apos;s Visakhapatnam ephemeris
                </p>
              </div>
            </div>

            <form onSubmit={handleQuerySubmit} className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., Is today a good day to buy a vehicle or start new work?"
                  maxLength={300}
                  disabled={isQuerying}
                  className="w-full px-4 py-3 pr-12 text-sm rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isQuerying || !query.trim()}
                  className="absolute right-2 top-2 bottom-2 px-3 rounded-lg bg-amber-500 text-white font-bold hover:bg-amber-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isQuerying ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </div>

              {/* Quick Suggestion Pills */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_QUERIES.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickSelect(q)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </form>

            {/* Loading State */}
            {isQuerying && (
              <div className="mt-5 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center space-y-2 animate-in fade-in">
                <div className="flex items-center justify-center gap-2 text-amber-600 dark:text-amber-400">
                  <Sparkles size={16} className="animate-spin" />
                  <span className="text-xs font-bold uppercase tracking-wider">Evaluating Muhurta</span>
                </div>
                <p className="text-xs italic text-slate-600 dark:text-slate-300">&ldquo;{loadingQuote}&rdquo;</p>
              </div>
            )}

            {/* Result State */}
            {queryResult && !isQuerying && (
              <div
                className={`mt-5 p-5 rounded-xl border transition-all ${
                  queryResult.decision === 'Yes'
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/30'
                    : queryResult.decision === 'No'
                    ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-500/30'
                    : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-500/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                      queryResult.decision === 'Yes'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : queryResult.decision === 'No'
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {queryResult.decision === 'Yes' ? (
                      <CheckCircle2 size={20} />
                    ) : queryResult.decision === 'No' ? (
                      <AlertCircle size={20} />
                    ) : (
                      <HelpCircle size={20} />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase font-extrabold tracking-wider text-slate-500 dark:text-slate-400">
                        Recommendation:
                      </span>
                      <span
                        className={`text-sm font-black uppercase ${
                          queryResult.decision === 'Yes'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : queryResult.decision === 'No'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {queryResult.decision}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                      {queryResult.explanation}
                    </p>
                    {queryResult.note && (
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-1 italic">
                        {queryResult.note}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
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
