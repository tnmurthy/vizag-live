'use client';

import { useState, useEffect, useMemo } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import {
  TrendingUp, TrendingDown, Minus, Fuel, Gem, Wheat,
  BarChart3, Search, RefreshCw, ExternalLink, Package2,
} from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';
import SponsorSlot from '@/components/SponsorSlot';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface GoldRate {
  id: string;
  city: string;
  date: string;
  purity: string;
  price_per_10g: number;
  gold_24k: number;
  silver_rate: number;
}

interface FuelPrice {
  id: string;
  city: string;
  date: string;
  petrol_price: number;
  diesel_price: number;
}

interface MandiPrice {
  id: string;
  commodity: string;
  variety: string;
  market: string;
  city: string;
  min_price: number;
  max_price: number;
  modal_price: number;
  arrivals_tonnes: number;
  unit: string;
  date: string;
  source: string;
  last_updated: string;
}

// ---------------------------------------------------------------------------
// Commodity colour map (for chip badges)
// ---------------------------------------------------------------------------
const COMMODITY_COLORS: Record<string, string> = {
  Tomato: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
  Onion: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400',
  Paddy: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400',
  Potato: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  'Green Chilli': 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400',
  'Red Chilli': 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400',
  Groundnut: 'bg-lime-100 text-lime-700 dark:bg-lime-500/20 dark:text-lime-400',
  Cotton: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-400',
  Jaggery: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
};

function commodityColor(name: string) {
  for (const [key, cls] of Object.entries(COMMODITY_COLORS)) {
    if (name.toLowerCase().includes(key.toLowerCase())) return cls;
  }
  return 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function MarketRatesPage() {
  const [gold, setGold] = useState<GoldRate | null>(null);
  const [fuel, setFuel] = useState<FuelPrice | null>(null);
  const [mandi, setMandi] = useState<MandiPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [mandiLoading, setMandiLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  const backendUrl = getBackendUrl();

  const fetchRates = async () => {
    setLoading(true);
    try {
      const [dailyRes] = await Promise.all([
        fetch(`${backendUrl}/api/v2/civic/pulse/rates/daily`),
      ]);
      if (dailyRes.ok) {
        const daily = await dailyRes.json();
        setGold(daily.gold);
        setFuel(daily.fuel);
      }
    } catch (err) {
      console.error('Failed to fetch daily rates:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMandi = async (commodity?: string) => {
    setMandiLoading(true);
    try {
      const params = new URLSearchParams({ limit: '80' });
      if (commodity) params.set('commodity', commodity);
      const res = await fetch(`${backendUrl}/api/v2/civic/pulse/rates/market?${params}`);
      if (res.ok) {
        const data: MandiPrice[] = await res.json();
        setMandi(data);
        setLastFetched(new Date());
      }
    } catch (err) {
      console.error('Failed to fetch mandi prices:', err);
    } finally {
      setMandiLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
    fetchMandi();
  }, []);

  // Client-side filter for instant search feedback
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mandi;
    return mandi.filter(
      (m) =>
        m.commodity.toLowerCase().includes(q) ||
        m.variety.toLowerCase().includes(q) ||
        m.market.toLowerCase().includes(q),
    );
  }, [mandi, search]);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  // Unique markets for summary pills
  const markets = useMemo(
    () => [...new Set(mandi.map((m) => m.market))].filter(Boolean),
    [mandi],
  );

  // Latest data date
  const latestDate = mandi[0]?.date ?? null;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
          <BarChart3 size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">
            Market Rates
          </h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Gold · Silver · Fuel · AGMARKNET Mandi Prices — Visakhapatnam
          </p>
        </div>
      </header>

      {/* Gold & Fuel Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gold & Silver */}
        <CivicCard accentColor="alert" className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-full" />
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
              <Gem size={20} className="text-amber-500" />
            </div>
            <h2 className="font-black text-lg uppercase tracking-tight">Gold & Silver</h2>
          </div>
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg" />
              <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            </div>
          ) : gold ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/10">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    Gold 24K (10g)
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {formatCurrency(gold.gold_24k)}
                  </p>
                </div>
                <Badge color="amber">{formatDate(gold.date)}</Badge>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    Silver (1kg)
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {formatCurrency(gold.silver_rate)}
                  </p>
                </div>
                <Badge color="slate">{gold.city}</Badge>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 italic">No gold rate data available</p>
          )}
        </CivicCard>

        {/* Fuel Prices */}
        <CivicCard accentColor="success" className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-emerald-500/10 to-transparent rounded-bl-full" />
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Fuel size={20} className="text-emerald-500" />
            </div>
            <h2 className="font-black text-lg uppercase tracking-tight">Fuel Prices</h2>
          </div>
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg" />
              <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            </div>
          ) : fuel ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/10">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                    Petrol (1L)
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {formatCurrency(fuel.petrol_price)}
                  </p>
                </div>
                <Badge color="green">{formatDate(fuel.date)}</Badge>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    Diesel (1L)
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {formatCurrency(fuel.diesel_price)}
                  </p>
                </div>
                <Badge color="slate">{fuel.city}</Badge>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 italic">No fuel price data available</p>
          )}
        </CivicCard>
      </div>

      {/* AGMARKNET Mandi Prices */}
      <CivicCard accentColor="civic">
        {/* Section header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center shrink-0">
              <Wheat size={20} className="text-green-600" />
            </div>
            <div>
              <h2 className="font-black text-lg uppercase tracking-tight">Mandi Prices</h2>
              <div className="flex items-center gap-2 mt-0.5">
                {latestDate && (
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {formatDate(latestDate)}
                  </span>
                )}
                {mandi[0]?.source && (
                  <a
                    href="https://agmarknet.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600 dark:text-green-400 uppercase tracking-widest hover:underline"
                  >
                    AGMARKNET <ExternalLink size={9} />
                  </a>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => fetchMandi(search || undefined)}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors shrink-0"
          >
            <RefreshCw size={13} className={mandiLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Markets summary pills */}
        {markets.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {markets.map((m) => (
              <button
                key={m}
                onClick={() => setSearch(m)}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-green-100 dark:hover:bg-green-500/20 hover:text-green-700 dark:hover:text-green-400 transition-colors"
              >
                {m}
              </button>
            ))}
            {search && (
              <button
                onClick={() => setSearch('')}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400"
              >
                Clear ×
              </button>
            )}
          </div>
        )}

        {/* Search */}
        <div className="relative mb-5">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search commodity, variety, or market…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/40"
          />
        </div>

        {/* Table */}
        {mandiLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <>
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100 dark:border-white/5">
                    <th className="pb-3 pr-4 pl-1">Commodity</th>
                    <th className="pb-3 pr-4">Market</th>
                    <th className="pb-3 pr-4 text-right">Arrivals (T)</th>
                    <th className="pb-3 pr-4 text-right">Min</th>
                    <th className="pb-3 pr-4 text-right">Max</th>
                    <th className="pb-3 pr-1 text-right">Modal ₹/qtl</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3 pr-4 pl-1">
                        <div>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${commodityColor(item.commodity)}`}
                          >
                            {item.commodity}
                          </span>
                          {item.variety && (
                            <p className="text-[10px] text-slate-400 mt-0.5 ml-0.5">
                              {item.variety}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-500 dark:text-slate-400 text-xs">
                        {item.market}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                        {item.arrivals_tonnes > 0 ? item.arrivals_tonnes.toFixed(1) : '—'}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                        {formatCurrency(item.min_price)}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                        {formatCurrency(item.max_price)}
                      </td>
                      <td className="py-3 pr-1 text-right font-mono font-black text-slate-900 dark:text-white">
                        {formatCurrency(item.modal_price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400">
              <span>
                {filtered.length} of {mandi.length} entries
                {search && ` matching "${search}"`}
              </span>
              {lastFetched && (
                <span>
                  Updated {lastFetched.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-16 text-slate-400 dark:text-slate-500">
            <Package2 size={48} className="mx-auto mb-4 opacity-30" />
            {search ? (
              <>
                <p className="text-sm font-bold">No results for &ldquo;{search}&rdquo;</p>
                <button
                  onClick={() => setSearch('')}
                  className="mt-2 text-xs text-green-600 dark:text-green-400 hover:underline"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="text-sm font-bold">No mandi data yet</p>
                <p className="text-xs mt-1 italic">
                  Add your AGMARKNET_API_KEY to .env and run the ingestion engine.
                </p>
                <a
                  href="https://data.gov.in/user/register"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-3 text-xs text-green-600 dark:text-green-400 hover:underline"
                >
                  Get free API key from data.gov.in <ExternalLink size={10} />
                </a>
              </>
            )}
          </div>
        )}
      </CivicCard>

      <SponsorSlot slot="market_rates" />
    </div>
  );
}
