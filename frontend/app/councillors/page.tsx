'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Users, Search, Phone, Mail } from 'lucide-react';

type Councillor = {
  name: string;
  ward: string;
  party: string;
  phone: string;
  email: string;
  attendance: number;
};

const MOCK_COUNCILLORS: Councillor[] = [
  { name: 'K. Srinivasa Rao', ward: 'Ward 12 (MVP Colony)', party: 'YSRCP', phone: '+91 98480 12345', email: 'ward12@gvmc.gov.in', attendance: 92 },
  { name: 'M. Lakshmi Prasanna', ward: 'Ward 15 (Seethammadhara)', party: 'TDP', phone: '+91 98480 54321', email: 'ward15@gvmc.gov.in', attendance: 88 },
  { name: 'V. Satyanarayana', ward: 'Ward 22 (Gajuwaka)', party: 'JSP', phone: '+91 98480 98765', email: 'ward22@gvmc.gov.in', attendance: 95 },
];

export default function CouncillorsPage() {
  const [search, setSearch] = useState('');

  const filtered = MOCK_COUNCILLORS.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.ward.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
          <Users size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Ward Councillors</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Know & Contact Your Local Representative</p>
        </div>
      </header>

      <CivicCard className="p-4">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search by Ward or Councillor Name..."
            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </CivicCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((c, idx) => (
          <CivicCard key={idx} className="p-6 space-y-4">
            <div>
              <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 rounded text-[9px] font-black uppercase tracking-wider">{c.party}</span>
              <h3 className="font-black text-slate-900 dark:text-white mt-2">{c.name}</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">{c.ward}</p>
            </div>

            <div className="border-t pt-3 space-y-2 text-xs font-bold text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Phone size={14} />
                <span>{c.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} />
                <span>{c.email}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">GVMC Attendance</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-50 dark:bg-emerald-950/10 text-emerald-600">{c.attendance}%</span>
              </div>
            </div>
          </CivicCard>
        ))}
      </div>
    </div>
  );
}
