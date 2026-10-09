'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import { Wheat, CloudRain, Leaf, TrendingUp, Sprout, BarChart3, Sun, Droplets } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';
import { loadMandi, type MandiSnapshot } from '@/lib/mandi';
import { BasketTable, MandiSource } from '@/components/MandiTables';

interface CropAdvisory {
  id: string;
  crop: string;
  season: string;
  advisory: string;
  district: string;
}


export default function FarmersPage() {
  const [advisories, setAdvisories] = useState<CropAdvisory[]>([]);
  const [mandi, setMandi] = useState<MandiSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const [agriRes, mandiData] = await Promise.all([
          fetch(`${backendUrl}/api/v2/civic/pulse/parity/agri`).catch(() => null),
          loadMandi(),
        ]);
        setMandi(mandiData);

        if (agriRes?.ok) {
          const data = await agriRes.json();
          setAdvisories(data);
        }
        // No stand-in advisories: four invented ones with chemical doses used
        // to show whenever the API was down (VL-TL49).
      } catch (error) {
        console.error('Farmers data fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const quickLinks = [
    { name: 'Farmer Schemes', desc: 'Input support, insurance, PM-KISAN', href: '/schemes', icon: Sprout, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { name: 'Mandi Prices', desc: 'Wholesale prices and MSPs', href: '/market-rates', icon: BarChart3, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { name: 'Weather Alerts', desc: 'IMD forecasts & rainfall', href: '/news', icon: CloudRain, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { name: 'Water Status', desc: 'Irrigation & supply', href: '/water', icon: Droplets, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-green-600/10 flex items-center justify-center text-green-600 shrink-0">
          <Wheat size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Farmers Portal</h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Crop Advisory • Mandi Prices • Schemes • Weather
          </p>
        </div>
      </header>

      {/* Quick Links Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickLinks.map((link, i) => (
          <Link key={i} href={link.href} className="group">
            <CivicCard className="text-center py-5 hover:shadow-lg dark:hover:bg-white/[0.03] transition-all h-full">
              <div className={`w-12 h-12 rounded-full ${link.bg} ${link.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                <link.icon size={22} />
              </div>
              <p className="font-bold text-sm text-slate-900 dark:text-white">{link.name}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{link.desc}</p>
            </CivicCard>
          </Link>
        ))}
      </div>

      {/* Season Banner */}
      <CivicCard className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-500/5 dark:to-emerald-500/5 border-green-100 dark:border-green-500/10 text-center py-8">
        <div className="flex items-center justify-center gap-3 mb-3">
          <Sun size={24} className="text-amber-500" />
          <Leaf size={24} className="text-green-500" />
          <CloudRain size={24} className="text-blue-500" />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Weather for farmers</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
          For district forecasts and agromet advisories, see{' '}
          <a href="https://mausam.imd.gov.in/" target="_blank" rel="noopener noreferrer" className="underline">IMD</a>.
        </p>
      </CivicCard>

      {/* Crop Advisories */}
      <CivicCard title="Crop Advisories" accentColor="civic">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800 rounded-xl" />)}
          </div>
        ) : (
          <div className="space-y-4">
            {advisories.length === 0 && (
              <p className="text-sm text-slate-500">No crop advisories are available right now.</p>
            )}
            {advisories.map((item) => (
              <div key={item.id} className="p-4 rounded-xl bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 hover:border-green-200 dark:hover:border-green-500/20 transition-colors">
                <div className="flex items-center flex-wrap gap-3 mb-2">
                  <Badge color="green">{item.crop}</Badge>
                  <Badge color="slate">{item.season}</Badge>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-auto">{item.district}</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{item.advisory}</p>
              </div>
            ))}
          </div>
        )}
      </CivicCard>

      {/* Mandi Snapshot */}
      {mandi && (
        <CivicCard title="Mandi Price Snapshot" accentColor="alert" className="space-y-3">
          <BasketTable data={mandi} limit={8} />
          <MandiSource data={mandi} />
          <Link href="/market-rates" className="block text-center mt-2 text-xs font-bold uppercase tracking-widest text-vizag-green hover:underline">
            All mandi prices and MSPs →
          </Link>
        </CivicCard>
      )}

      {/* Government Schemes for Farmers */}
      <CivicCard title="Active Farmer Schemes" accentColor="civic">
        <div className="space-y-3">
          {[
            { name: 'PM-KISAN', benefit: '₹6,000/year in 3 instalments', status: 'Central' },
            { name: 'Crop Insurance (PMFBY)', benefit: 'Subsidised crop insurance; enrol before each season cut-off date', status: 'Central' },
            { name: 'State input support', benefit: 'Andhra Pradesh per-farmer support; see the schemes page for the current scheme', status: 'State' },
          ].map((scheme, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors">
              <div>
                <p className="font-bold text-sm text-slate-900 dark:text-white">{scheme.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{scheme.benefit}</p>
              </div>
              <Badge color={scheme.status === 'Active' ? 'green' : 'amber'}>{scheme.status}</Badge>
            </div>
          ))}
        </div>
        <Link href="/schemes" className="block text-center mt-4 text-xs font-bold uppercase tracking-widest text-vizag-green hover:underline">
          View All Government Schemes →
        </Link>
      </CivicCard>
    </div>
  );
}
