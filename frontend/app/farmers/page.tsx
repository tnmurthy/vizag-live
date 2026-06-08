'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import { Wheat, CloudRain, Leaf, TrendingUp, Sprout, BarChart3, Sun, Droplets } from 'lucide-react';

interface CropAdvisory {
  id: string;
  crop: string;
  season: string;
  advisory: string;
  district: string;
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

export default function FarmersPage() {
  const [advisories, setAdvisories] = useState<CropAdvisory[]>([]);
  const [mandi, setMandi] = useState<MandiPrice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
        const [agriRes, mandiRes] = await Promise.all([
          fetch(`${backendUrl}/api/v2/civic/pulse/parity/agri`).catch(() => null),
          fetch(`${backendUrl}/api/v2/civic/pulse/rates/market`).catch(() => null),
        ]);

        if (agriRes?.ok) {
          const data = await agriRes.json();
          setAdvisories(data);
        } else {
          // Fallback advisory data
          setAdvisories([
            { id: '1', crop: 'Paddy (Kharif)', season: 'Kharif 2026', advisory: 'Pre-monsoon land preparation recommended. Apply basal dose of DAP at 100 kg/ha.', district: 'Nalgonda' },
            { id: '2', crop: 'Cotton', season: 'Kharif 2026', advisory: 'Bt cotton seed availability confirmed. Sowing window: June 15 - July 15 for optimal yield.', district: 'Adilabad' },
            { id: '3', crop: 'Maize', season: 'Kharif 2026', advisory: 'Seed treatment with Thiram @ 3g/kg recommended. Ensure proper spacing of 60x20 cm.', district: 'Karimnagar' },
            { id: '4', crop: 'Red Gram (Tur)', season: 'Kharif 2026', advisory: 'Intercrop with sorghum for better land utilization. Apply Rhizobium culture before sowing.', district: 'Mahbubnagar' },
          ]);
        }

        if (mandiRes?.ok) {
          const data = await mandiRes.json();
          setMandi(data);
        }
      } catch (error) {
        console.error('Farmers data fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  const quickLinks = [
    { name: 'Rythu Bandhu', desc: '₹10,000/acre input support', href: '/schemes', icon: Sprout, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { name: 'Mandi Prices', desc: 'Live commodity rates', href: '/market-rates', icon: BarChart3, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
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
        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Kharif Season 2026</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
          Southwest monsoon expected by June 15. Pre-monsoon preparation advisory active across all districts.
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
            {advisories.map((item) => (
              <div key={item.id} className="p-4 rounded-xl bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 hover:border-green-200 dark:hover:border-green-500/20 transition-colors">
                <div className="flex items-center gap-3 mb-2">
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
      {mandi.length > 0 && (
        <CivicCard title="Mandi Price Snapshot" accentColor="amber">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100 dark:border-white/5">
                  <th className="pb-3 pr-4">Commodity</th>
                  <th className="pb-3 pr-4">Market</th>
                  <th className="pb-3 text-right">Modal Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                {mandi.slice(0, 8).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 pr-4 font-bold text-slate-900 dark:text-white">{item.commodity}</td>
                    <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">{item.market}</td>
                    <td className="py-3 text-right font-mono font-bold text-slate-900 dark:text-white">{formatCurrency(item.modal_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link href="/market-rates" className="block text-center mt-4 text-xs font-bold uppercase tracking-widest text-telangana-green hover:underline">
            View All Market Rates →
          </Link>
        </CivicCard>
      )}

      {/* Government Schemes for Farmers */}
      <CivicCard title="Active Farmer Schemes" accentColor="blue">
        <div className="space-y-3">
          {[
            { name: 'Rythu Bandhu', benefit: '₹10,000/acre per season', status: 'Active' },
            { name: 'Rythu Bima', benefit: 'Life insurance cover of ₹5 lakh', status: 'Active' },
            { name: 'PM-KISAN', benefit: '₹6,000/year in 3 instalments', status: 'Active' },
            { name: 'Crop Insurance (PMFBY)', benefit: 'Premium subsidy for Kharif crops', status: 'Enrollment Open' },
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
        <Link href="/schemes" className="block text-center mt-4 text-xs font-bold uppercase tracking-widest text-telangana-green hover:underline">
          View All Government Schemes →
        </Link>
      </CivicCard>
    </div>
  );
}
