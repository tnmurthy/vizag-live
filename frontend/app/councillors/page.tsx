'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Users, Search, Phone, Mail, Award, CheckCircle2, Clock, AlertTriangle, Filter } from 'lucide-react';
import { useArea } from '@/lib/context/AreaContext';

type Representative = {
  id: string;
  name: string;
  role: 'Corporator' | 'MLA' | 'MP';
  wardOrConstituency: string;
  party: string;
  phone: string;
  email: string;
  attendance: number;
  scorecard: {
    resolvedPct: number;
    avgResolutionDays: number;
    totalGrievances: number;
    rating: number; // out of 5
  };
};

const REPRESENTATIVES: Representative[] = [
  { 
    id: '1',
    name: 'K. Srinivasa Rao', 
    role: 'Corporator',
    wardOrConstituency: 'Ward 12 (MVP Colony)', 
    party: 'YSRCP', 
    phone: '+91 98480 12345', 
    email: 'ward12@gvmc.gov.in', 
    attendance: 92,
    scorecard: { resolvedPct: 88, avgResolutionDays: 3.4, totalGrievances: 142, rating: 4.3 }
  },
  { 
    id: '2',
    name: 'M. Lakshmi Prasanna', 
    role: 'Corporator',
    wardOrConstituency: 'Ward 15 (Seethammadhara)', 
    party: 'TDP', 
    phone: '+91 98480 54321', 
    email: 'ward15@gvmc.gov.in', 
    attendance: 88,
    scorecard: { resolvedPct: 76, avgResolutionDays: 5.1, totalGrievances: 98, rating: 3.8 }
  },
  { 
    id: '3',
    name: 'V. Satyanarayana', 
    role: 'Corporator',
    wardOrConstituency: 'Ward 22 (Gajuwaka)', 
    party: 'JSP', 
    phone: '+91 98480 98765', 
    email: 'ward22@gvmc.gov.in', 
    attendance: 95,
    scorecard: { resolvedPct: 94, avgResolutionDays: 2.1, totalGrievances: 215, rating: 4.8 }
  },
  {
    id: '4',
    name: 'Ganta Srinivasa Rao',
    role: 'MLA',
    wardOrConstituency: 'Visakhapatnam North',
    party: 'TDP',
    phone: '+91 98490 11223',
    email: 'mla.north@ap.gov.in',
    attendance: 91,
    scorecard: { resolvedPct: 82, avgResolutionDays: 4.0, totalGrievances: 540, rating: 4.1 }
  },
  {
    id: '5',
    name: 'M. Sribharat',
    role: 'MP',
    wardOrConstituency: 'Visakhapatnam Lok Sabha',
    party: 'TDP',
    phone: '+91 98490 99887',
    email: 'mp.vizag@sansad.in',
    attendance: 96,
    scorecard: { resolvedPct: 90, avgResolutionDays: 3.0, totalGrievances: 1200, rating: 4.6 }
  }
];

export default function CouncillorsPage() {
  const { selectedArea } = useArea();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');

  const filtered = REPRESENTATIVES.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) || 
      r.wardOrConstituency.toLowerCase().includes(search.toLowerCase()) ||
      r.party.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || r.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">
              Ward Scorecards & Leaders
            </h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
              Accountability Matrix & Direct Contact for {selectedArea?.name || 'Visakhapatnam'}
            </p>
          </div>
        </div>
      </header>

      {/* Search & Filter Bar */}
      <CivicCard className="p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search by name, ward, constituency, or party..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['ALL', 'Corporator', 'MLA', 'MP'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                roleFilter === role
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </CivicCard>

      {/* Representatives Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((r) => (
          <CivicCard key={r.id} className="p-6 space-y-4 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 rounded text-[9px] font-black uppercase tracking-wider">
                    {r.party}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-[9px] font-black uppercase tracking-wider">
                    {r.role}
                  </span>
                </div>
                <h3 className="font-black text-slate-900 dark:text-white text-lg mt-2">{r.name}</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{r.wardOrConstituency}</p>
              </div>
              <div className="text-right">
                <div className="text-xl font-black text-amber-500">★ {r.scorecard.rating.toFixed(1)}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Citizen Score</div>
              </div>
            </div>

            {/* Scorecard Metrics */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 text-center">
              <div>
                <div className="flex items-center justify-center gap-1 text-emerald-600 text-xs font-black">
                  <CheckCircle2 size={12} />
                  {r.scorecard.resolvedPct}%
                </div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Resolved</div>
              </div>
              <div>
                <div className="flex items-center justify-center gap-1 text-indigo-600 text-xs font-black">
                  <Clock size={12} />
                  {r.scorecard.avgResolutionDays}d
                </div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Avg Speed</div>
              </div>
              <div>
                <div className="text-slate-800 dark:text-slate-200 text-xs font-black">
                  {r.scorecard.totalGrievances}
                </div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Total Grievances</div>
              </div>
            </div>

            {/* Contact Actions */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-xs font-bold">
              <div className="flex gap-4 text-slate-600 dark:text-slate-400">
                <a href={`tel:${r.phone}`} className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
                  <Phone size={14} />
                  <span>Call</span>
                </a>
                <a href={`mailto:${r.email}`} className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
                  <Mail size={14} />
                  <span>Email</span>
                </a>
              </div>
              <div className="text-[10px] text-slate-400">
                Council Attendance: <strong className="text-slate-700 dark:text-slate-300">{r.attendance}%</strong>
              </div>
            </div>
          </CivicCard>
        ))}
      </div>
    </div>
  );
}

