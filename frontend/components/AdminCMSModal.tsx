'use client';

import { useState } from 'react';
import { 
  Plus, 
  Rss, 
  Building2, 
  AlertOctagon, 
  Award, 
  CheckCircle, 
  Calendar, 
  Pin, 
  FileText, 
  Settings,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import CivicCard from '@/components/ui/CivicCard';

export default function AdminCMSModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'news' | 'hiring' | 'layoffs' | 'skills' | 'automation'>('news');
  const [headline, setHeadline] = useState('');
  const [category, setCategory] = useState('AI');
  const [companyName, setCompanyName] = useState('');
  const [summary, setSummary] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black">
              CMS
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider">Career Intelligence Admin CMS</h2>
              <p className="text-[11px] text-slate-400">Publish, automate RSS feeds, pin news, and manage content</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-slate-300"
          >
            Close
          </button>
        </div>

        {/* CMS Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 pt-3 gap-2 overflow-x-auto">
          {[
            { id: 'news', label: 'Publish Tech News', icon: Rss },
            { id: 'hiring', label: 'Hiring Companies', icon: Building2 },
            { id: 'layoffs', label: 'Layoff Reports', icon: AlertOctagon },
            { id: 'skills', label: 'Trending Skills', icon: Award },
            { id: 'automation', label: 'RSS Automation', icon: RefreshCw },
          ].map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-black uppercase tracking-wider rounded-t-lg transition-all border-b-2 ${
                  isActive
                    ? 'border-indigo-600 bg-white dark:bg-slate-900 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
                }`}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'news' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Article Headline</label>
                  <input
                    type="text"
                    placeholder="e.g. OpenAI Releases GPT-5 Developer Preview"
                    className="w-full px-3 py-2 border rounded-lg text-xs dark:bg-slate-800 dark:border-slate-700"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Category</label>
                  <select 
                    className="w-full px-3 py-2 border rounded-lg text-xs dark:bg-slate-800 dark:border-slate-700"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {['AI', 'Cybersecurity', 'Cloud', 'DevOps', 'Programming', 'Data', 'Startup', 'Enterprise', 'Quantum', 'Open Source'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">40-Word Summary</label>
                <textarea
                  rows={3}
                  placeholder="Enter clean, concise summary..."
                  className="w-full px-3 py-2 border rounded-lg text-xs dark:bg-slate-800 dark:border-slate-700"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-4 pt-2">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input type="checkbox" className="rounded text-indigo-600" />
                  <span>Pin as Important News</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input type="checkbox" className="rounded text-indigo-600" defaultChecked />
                  <span>Auto-generate SEO Tags</span>
                </label>
              </div>

              <button className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2">
                <Plus size={16} />
                <span>Publish Tech News Card</span>
              </button>
            </div>
          )}

          {activeTab === 'automation' && (
            <div className="space-y-4">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-800/40 text-xs space-y-2">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black uppercase">
                  <Sparkles size={16} />
                  <span>AI Automated Feed Aggregator</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  The engine automatically polls Greenhouse, Lever, Hacker News, TechCrunch, and official AI blogs (OpenAI, Anthropic, Google AI) every 15 minutes to generate deduplicated draft summaries.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { name: 'OpenAI News & Research Blog', status: 'Active (Last sync 4m ago)', count: '14 fetched today' },
                  { name: 'Anthropic Newsroom Feed', status: 'Active (Last sync 10m ago)', count: '8 fetched today' },
                  { name: 'Hacker News YC Hiring Feed', status: 'Active (Last sync 2m ago)', count: '65 fetched today' },
                  { name: 'Layoffs.fyi Verified API', status: 'Active (Last sync 1h ago)', count: '2 verified today' },
                ].map((feed, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 border rounded-xl dark:border-slate-800 text-xs">
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">{feed.name}</div>
                      <div className="text-[10px] text-emerald-600">{feed.status}</div>
                    </div>
                    <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px] text-slate-600 dark:text-slate-400">
                      {feed.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
