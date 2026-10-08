'use client';

import { useState, useEffect } from 'react';
import CivicCard from './ui/CivicCard';
import { getBackendUrl } from '@/lib/utils';
import WhatsAppShareButton from './WhatsAppShareButton';
import Link from 'next/link';

export default function MandiPricesWidget() {
  const [prices, setPrices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await fetch(`${getBackendUrl()}/api/v2/civic/pulse/rates/market`);
        const data = await res.json();
        setPrices(data);
      } catch (error) {
        console.error('Mandi fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrices();
  }, []);

  if (isLoading) return <div className="h-48 animate-pulse bg-slate-100 dark:bg-white/5 rounded-xl" />;

  const topRatesSummary = prices.slice(0, 3).map(p => `${p.commodity}: ₹${p.modal_price}/${p.unit}`).join(', ');

  return (
    <CivicCard 
      title="Rythu Bazaar / Mandi Rates" 
      subtitle="Today's Verified Daily Vegetable Rates" 
      accentColor="success"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            MVP Rythu Bazaar / Vizag
          </span>
          <WhatsAppShareButton
            title="Today's Rythu Bazaar Vegetable & Mandi Rates"
            summary={topRatesSummary || "Check today's mandi prices for tomato, onion, and essentials"}
            category="Mandi Rates"
            area="Visakhapatnam"
            url="https://www.vizag.live/market-rates"
            compact={true}
          />
        </div>

        <div className="grid grid-cols-1 gap-2">
          {prices.length > 0 ? prices.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 hover:border-emerald-200 transition-all">
               <div className="flex items-center gap-3">
                  <span className="text-lg">🥗</span>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white uppercase leading-none">{item.commodity}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{item.market} Market</p>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">₹{item.modal_price}</p>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">per {item.unit}</p>
               </div>
            </div>
          )) : (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-lg">🍅</span>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white uppercase leading-none">Tomato (Local)</p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mt-1">MVP Rythu Bazaar</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">₹32</p>
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">per kg</p>
              </div>
            </div>
          )}
        </div>
        
        <Link 
          href="/market-rates" 
          className="block text-center w-full py-2 rounded-lg bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-md"
        >
          View Full Mandi &amp; Rythu Bazaar Rates →
        </Link>
      </div>
    </CivicCard>
  );
}
