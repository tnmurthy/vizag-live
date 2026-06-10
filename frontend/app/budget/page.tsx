'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';

const WARDS = Array.from({ length: 10 }, (_, i) => `Ward ${i + 1}`);
const YEARS = ['2024-25', '2023-24', '2022-23', '2021-22'];

import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';

export default function BudgetPage() {
  const { selectedArea } = useArea();
  const [budgetItems, setBudgetItems] = useState<any[]>([]);
  const [contractors] = useState<any[]>([
    { name: 'Sri Bhadra Constructions', value: 4500000 },
    { name: 'Vizag Infra Projects', value: 12000000 }
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBudget = async () => {
      if (!selectedArea) return;
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const res = await fetch(`${backendUrl}/api/v2/civic/pulse/budget?area_id=${selectedArea.id}`);
        if (!res.ok) throw new Error('Failed to load budget');
        const data = await res.json();
        setBudgetItems(data);
      } catch (e) {
        console.error('Failed to load budget data', e);
        // Fallback mock budget data matching backend model
        setBudgetItems([
          { category: "Education", allocation_cr: 250, percentage: 25.0 },
          { category: "Health & Wellness", allocation_cr: 150, percentage: 15.0 },
          { category: "Agriculture", allocation_cr: 200, percentage: 20.0 },
          { category: "Infrastructure", allocation_cr: 300, percentage: 30.0 },
          { category: "Others", allocation_cr: 100, percentage: 10.0 }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchBudget();
  }, [selectedArea]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Ward Budget</h1>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          Sanctioned vs. spent — follow the money · {selectedArea?.name || 'All Areas'}
        </p>
      </header>

      {/* Budget Utilisation Visualisation */}
      <CivicCard className="p-6 space-y-4">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-500">Budget Allocation</h2>
        {loading ? (
          <div className="h-4 bg-slate-100 rounded-full animate-pulse" />
        ) : (
          <div className="space-y-3">
            {budgetItems.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
                  <span>{item.category}</span>
                  <span>{item.percentage}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: `${item.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </CivicCard>

      {/* Department Breakdown Table */}
      <CivicCard className="p-6 space-y-4">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-500">Department Breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                <th className="pb-2">Department</th>
                <th className="pb-2 text-right">Allocation (Crores)</th>
                <th className="pb-2 text-right">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-300 italic">
                    Loading breakdown…
                  </td>
                </tr>
              ) : budgetItems.length > 0 ? (
                budgetItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors">
                    <td className="py-3 font-black">{item.category}</td>
                    <td className="py-3 text-right text-slate-900 dark:text-white">₹{item.allocation_cr} Cr</td>
                    <td className="py-3 text-right text-slate-900 dark:text-white">{item.percentage}%</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-300 italic">
                    No budget data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CivicCard>

      {/* Contractor List */}
      <CivicCard className="p-6 space-y-4">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-500">Contractors</h2>
        {contractors.length === 0 ? (
          <p className="text-sm text-slate-400 italic">No contractor data for selected ward/year.</p>
        ) : (
          <ul className="space-y-2">
            {contractors.map((c, i) => (
              <li key={i} className="flex justify-between text-sm py-2 border-b border-slate-50">
                {/* TODO: render contractor name, work, contract value */}
                <span className="font-semibold text-slate-700">{c.name}</span>
                <span className="text-slate-400">₹{c.value?.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </CivicCard>
    </div>
  );
}
