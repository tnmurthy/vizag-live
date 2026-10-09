'use client';

import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import CivicCard from '@/components/ui/CivicCard';
import { BasketTable, MspTable, MandiSource } from '@/components/MandiTables';
import { loadMandi, type MandiSnapshot } from '@/lib/mandi';

// Mandi prices used to come from the backend's mandi_prices table, filled by
// a data.gov.in API that is unavailable; the page's gold and fuel cards read
// tables nothing fills. It now shows the daily Agmarknet snapshot for Andhra
// Pradesh (VL-TL49) and says plainly that gold and fuel are not published.

export default function MarketRatesPage() {
  const [data, setData] = useState<MandiSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMandi().then((snapshot) => {
      setData(snapshot);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
          <BarChart3 size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Mandi Prices</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Andhra Pradesh wholesale markets · Agmarknet
          </p>
        </div>
      </header>

      {loading ? (
        <div className="h-64 animate-pulse bg-slate-100 dark:bg-white/5 rounded-xl" />
      ) : data ? (
        <>
          <CivicCard title="Market prices" className="p-5 space-y-3">
            <BasketTable data={data} />
          </CivicCard>
          <CivicCard title="Minimum Support Prices" className="p-5 space-y-3">
            <MspTable data={data} />
          </CivicCard>
          <MandiSource data={data} />
        </>
      ) : (
        <CivicCard className="p-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Mandi prices are not available right now. See{' '}
            <a href="https://agmarknet.gov.in/" target="_blank" rel="noopener noreferrer" className="underline">Agmarknet</a>.
          </p>
        </CivicCard>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        We don&apos;t publish gold or fuel prices. For gold, see the{' '}
        <a href="https://ibjarates.com/" target="_blank" rel="noopener noreferrer" className="underline">IBJA reference rate</a>.
      </p>
    </div>
  );
}
