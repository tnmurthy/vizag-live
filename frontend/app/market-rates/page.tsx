'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import { TrendingUp, TrendingDown, Minus, Fuel, Gem, Wheat, BarChart3 } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';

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
  market: string;
  min_price: number;
  max_price: number;
  modal_price: number;
  date: string;
}

export default function MarketRatesPage() {
  const [gold, setGold] = useState<GoldRate | null>(null);
  const [fuel, setFuel] = useState<FuelPrice | null>(null);
  const [mandi, setMandi] = useState<MandiPrice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRates = async () => {
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        
        const [dailyRes, mandiRes] = await Promise.all([
          fetch(`${backendUrl}/api/v2/civic/pulse/rates/daily`),
          fetch(`${backendUrl}/api/v2/civic/pulse/rates/market`),
        ]);

        if (dailyRes.ok) {
          const daily = await dailyRes.json();
          setGold(daily.gold);
          setFuel(daily.fuel);
        }
        if (mandiRes.ok) {
          const mandiData = await mandiRes.json();
          setMandi(mandiData);
        }
      } catch (error) {
        console.error('Failed to fetch rates:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRates();
  }, []);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(val);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
          <BarChart3 size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Market Rates</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Gold • Silver • Fuel • Mandi Commodities — Visakhapatnam
          </p>
        </div>
      </header>

      {/* Gold & Silver */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg" />
              <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            </div>
          ) : gold ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/10">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">Gold 24K (10g)</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{formatCurrency(gold.gold_24k)}</p>
                </div>
                <Badge color="amber">{gold.date}</Badge>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Silver (1kg)</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{formatCurrency(gold.silver_rate)}</p>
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
              <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg" />
              <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            </div>
          ) : fuel ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/10">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Petrol (1L)</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{formatCurrency(fuel.petrol_price)}</p>
                </div>
                <Badge color="green">{fuel.date}</Badge>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Diesel (1L)</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{formatCurrency(fuel.diesel_price)}</p>
                </div>
                <Badge color="slate">{fuel.city}</Badge>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 italic">No fuel price data available</p>
          )}
        </CivicCard>
      </div>

      {/* Mandi Prices */}
      <CivicCard accentColor="civic" title="Mandi Commodity Prices">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
            <Wheat size={20} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Latest agricultural commodity prices from Vizag mandis</p>
          </div>
        </div>
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg" />)}
          </div>
        ) : mandi.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100 dark:border-white/5">
                  <th className="pb-3 pr-4">Commodity</th>
                  <th className="pb-3 pr-4">Market</th>
                  <th className="pb-3 pr-4 text-right">Min</th>
                  <th className="pb-3 pr-4 text-right">Max</th>
                  <th className="pb-3 text-right">Modal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                {mandi.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 pr-4 font-bold text-slate-900 dark:text-white">{item.commodity}</td>
                    <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">{item.market}</td>
                    <td className="py-3 pr-4 text-right font-mono text-slate-600 dark:text-slate-300">{formatCurrency(item.min_price)}</td>
                    <td className="py-3 pr-4 text-right font-mono text-slate-600 dark:text-slate-300">{formatCurrency(item.max_price)}</td>
                    <td className="py-3 text-right font-mono font-bold text-slate-900 dark:text-white">{formatCurrency(item.modal_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400 dark:text-slate-500">
            <Wheat size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-sm italic">No mandi data available yet. Run the ingestion engine to fetch latest prices.</p>
          </div>
        )}
      </CivicCard>
    </div>
  );
}
o fetch latest prices.</p>
          </div>
        )}
      </CivicCard>
    </div>
  );
}
