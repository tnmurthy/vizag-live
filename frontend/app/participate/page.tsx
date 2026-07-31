'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Vote, FileText, PlusCircle, CheckCircle, Share2, Flame } from 'lucide-react';
import { useArea } from '@/lib/context/AreaContext';

type Petition = {
  id: string;
  title: string;
  targetOfficial: string;
  ward: string;
  description: string;
  signaturesCount: number;
  goalSignatures: number;
  author: string;
  category: string;
  userSigned?: boolean;
};

const INITIAL_PETITIONS: Petition[] = [
  {
    id: 'p1',
    title: 'Install Pedestrian Crossing & Signal at MVP Double Road Junction',
    targetOfficial: 'GVMC Traffic Cell & Ward 12 Corporator',
    ward: 'MVP Colony (Ward 12)',
    description: 'School children and senior citizens face dangerous traffic everyday crossing near AS Raja College junction. We request an immediate traffic signal and zebra crossing.',
    signaturesCount: 428,
    goalSignatures: 500,
    author: 'R. Kamesh (MVP Residents Association)',
    category: 'Road Safety'
  },
  {
    id: 'p2',
    title: 'Fix Weekly Water Supply Schedule Irregularities in Ward 15',
    targetOfficial: 'Superintending Engineer, GVMC Water Works',
    ward: 'Seethammadhara (Ward 15)',
    description: 'Drinking water is being released at unpredictable hours (between 2 AM and 4 AM). We request fixed 6 AM to 8 AM supply hours.',
    signaturesCount: 890,
    goalSignatures: 1000,
    author: 'S. Sunitha',
    category: 'Water Works'
  },
  {
    id: 'p3',
    title: 'Extend RK Beach Road Car-Free Zone to Weekends 5 PM - 9 PM',
    targetOfficial: 'Visakhapatnam City Traffic Police & Mayor',
    ward: 'Beach Road (Ward 18)',
    description: 'Creating a safe, pedestrianized cultural corridor on weekends will boost local tourism, clean air quality, and family outdoor spaces.',
    signaturesCount: 1250,
    goalSignatures: 1500,
    author: 'Vizag Clean & Green Coalition',
    category: 'Civic Space'
  }
];

export default function ParticipatePage() {
  const { selectedArea } = useArea();
  const [petitions, setPetitions] = useState<Petition[]>(INITIAL_PETITIONS);
  const [activeTab, setActiveTab] = useState<'petitions' | 'budgeting'>('petitions');
  
  const [allocation, setAllocation] = useState<Record<string, number>>({
    'Roads & Drainage': 40,
    'Parks & Greenery': 30,
    'Drinking Water & Sanitation': 30,
  });

  const handleSign = (id: string) => {
    setPetitions(prev => prev.map(p => {
      if (p.id === id) {
        const isSigned = p.userSigned;
        return {
          ...p,
          signaturesCount: isSigned ? p.signaturesCount - 1 : p.signaturesCount + 1,
          userSigned: !isSigned
        };
      }
      return p;
    }));
  };

  const handleSliderChange = (key: string, val: number) => {
    setAllocation((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
            <Vote size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">
              Civic Action & Petitions
            </h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
              ForThePeople Campaigns & Participatory Governance for {selectedArea?.name || 'Visakhapatnam'}
            </p>
          </div>
        </div>

        <button className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-rose-600/20 transition-all">
          <PlusCircle size={16} />
          <span>Start Petition</span>
        </button>
      </header>

      {/* Tabs Header */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('petitions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
            activeTab === 'petitions'
              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border border-rose-200 dark:border-rose-800/40'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText size={16} />
          <span>Active Citizen Petitions ({petitions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('budgeting')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
            activeTab === 'budgeting'
              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border border-rose-200 dark:border-rose-800/40'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Vote size={16} />
          <span>Ward Budget Allocation</span>
        </button>
      </div>

      {activeTab === 'petitions' ? (
        <div className="space-y-6">
          {petitions.map((p) => {
            const progress = Math.min(100, Math.round((p.signaturesCount / p.goalSignatures) * 100));
            return (
              <CivicCard key={p.id} className="p-6 space-y-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 rounded text-[9px] font-black uppercase tracking-wider">
                        {p.category}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">• {p.ward}</span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug">{p.title}</h3>
                    <p className="text-xs text-slate-500 font-medium">To: <strong className="text-slate-700 dark:text-slate-300">{p.targetOfficial}</strong></p>
                  </div>
                  <div className="flex items-center gap-1 text-rose-600 bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1 rounded-lg text-xs font-black shrink-0">
                    <Flame size={14} />
                    <span>Trending</span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{p.description}</p>

                {/* Signature Progress Bar */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-800 dark:text-slate-200">
                      <strong>{p.signaturesCount.toLocaleString()}</strong> signatures
                    </span>
                    <span className="text-slate-400">Goal: {p.goalSignatures.toLocaleString()} ({progress}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500 transition-all duration-500" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                  <div className="text-[11px] text-slate-400">
                    Started by <strong className="text-slate-600 dark:text-slate-400">{p.author}</strong>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        if (navigator.share) {
                          navigator.share({ title: p.title, url: window.location.href });
                        }
                      }}
                      className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <Share2 size={14} />
                      <span>Share</span>
                    </button>

                    <button
                      onClick={() => handleSign(p.id)}
                      className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                        p.userSigned
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20'
                      }`}
                    >
                      {p.userSigned ? (
                        <>
                          <CheckCircle size={14} />
                          <span>Signed</span>
                        </>
                      ) : (
                        <span>Sign Petition</span>
                      )}
                    </button>
                  </div>
                </div>
              </CivicCard>
            );
          })}
        </div>
      ) : (
        <CivicCard className="p-6 space-y-6">
          <div>
            <h2 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Participatory Ward Fund Allocation
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Select how you believe the annual ₹50 Lakh Ward Development Fund for {selectedArea?.name || 'your area'} should be distributed across public services.
            </p>
          </div>

          <div className="space-y-5">
            {Object.entries(allocation).map(([key, val]) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-slate-700 dark:text-slate-300">{key}</span>
                  <span className="text-rose-600">{val}% (₹{(50 * (val / 100)).toFixed(1)} Lakhs)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={val}
                  onChange={(e) => handleSliderChange(key, Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-600"
                />
              </div>
            ))}
          </div>

          <button className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-rose-600/20 transition-all">
            Submit Citizen Budget Preference
          </button>
        </CivicCard>
      )}
    </div>
  );
}

