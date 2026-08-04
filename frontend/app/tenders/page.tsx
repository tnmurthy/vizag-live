'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { getBackendUrl } from '@/lib/utils';

const CATEGORIES = ['All', 'Roads', 'Water', 'Buildings', 'IT', 'Health'];

export default function TendersPage() {
  const [tenders, setTenders] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(false);
  const [subscribedCategories, setSubscribedCategories] = useState<string[]>([]);

  // TODO: fetch tenders from /api/v2/civic/tenders?search=&category=
  const fetchTenders = async () => {
    setLoading(true);
    try {
      // const res = await fetch(`${getBackendUrl()}/api/v2/civic/tenders?search=${search}&category=${category}`);
      // const data = await res.json();
      // setTenders(data.tenders);
    } catch (e) {
      console.error('Failed to load tenders', e);
    } finally {
      setLoading(false);
    }
  };

  const toggleSubscribe = (cat: string) => {
    setSubscribedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
    // TODO: POST /api/v2/civic/tenders/subscribe { category: cat }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900">TENDERS</h1>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          GVMC & VMRDA public procurement notices
        </p>
      </header>

      {/* Search & Filter Section */}
      <CivicCard className="p-6 space-y-4">
        <div className="flex gap-3 flex-wrap">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tenders by title or department…"
            className="flex-1 min-w-[200px] bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all text-slate-900"
          />
          <button
            onClick={fetchTenders}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all"
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>
        {/* Category filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                category === cat
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        {/* Category alert subscriptions */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Subscribe to category alerts</p>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.filter(c => c !== 'All').map(cat => (
              <button
                key={cat}
                onClick={() => toggleSubscribe(cat)}
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                  subscribedCategories.includes(cat)
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {subscribedCategories.includes(cat) ? '✓ ' : '+ '}{cat}
              </button>
            ))}
          </div>
        </div>
      </CivicCard>

      {/* Tender Cards Section */}
      <div className="space-y-4">
        {tenders.length === 0 ? (
          <CivicCard className="p-12 text-center text-slate-400 italic text-sm">
            {/* TODO: replace with skeleton loaders while fetching */}
            Search to load tenders or no results found.
          </CivicCard>
        ) : (
          tenders.map((tender, idx) => (
            <CivicCard key={idx} className="p-6">
              {/* TODO: render TenderCard component here */}
              <pre className="text-xs text-slate-500">{JSON.stringify(tender, null, 2)}</pre>
            </CivicCard>
          ))
        )}
      </div>
    </div>
  );
}
