'use client';

import { useState } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { 
  Briefcase, 
  Search, 
  Filter, 
  Sparkles, 
  TrendingUp, 
  Building2, 
  Rss, 
  ShieldAlert, 
  Award, 
  Bookmark, 
  Heart, 
  Share2, 
  Clock, 
  ExternalLink,
  ChevronRight,
  Bell,
  Sliders,
  CheckCircle2,
  Lock,
  Zap,
  Bot
} from 'lucide-react';
import { 
  MOCK_TECH_NEWS, 
  MOCK_HIRING_COMPANIES, 
  MOCK_SKILL_TRENDS, 
  MOCK_LAYOFF_REPORTS, 
  MOCK_CAREER_INSIGHTS 
} from '@/lib/data/careerData';
import { TechCategory } from '@/lib/types/career';
import AICareerAssistant from '@/components/AICareerAssistant';
import AdminCMSModal from '@/components/AdminCMSModal';

const CATEGORIES: TechCategory[] = [
  'AI', 'Cybersecurity', 'Cloud', 'DevOps', 'Programming', 'Data', 'Startup', 'Enterprise', 'Quantum', 'Open Source'
];

export default function CareerHubPage() {
  // Global Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  
  // Interactive User States
  const [likedArticles, setLikedArticles] = useState<Record<string, boolean>>({});
  const [bookmarkedArticles, setBookmarkedArticles] = useState<Record<string, boolean>>({});
  const [savedJobs, setSavedJobs] = useState<Record<string, boolean>>({});
  const [isCMSOpen, setIsCMSOpen] = useState(false);
  const [activeTabSection, setActiveTabSection] = useState<'all' | 'news' | 'hiring' | 'skills' | 'layoffs' | 'insights'>('all');

  // Personalization Filters
  const [userDegree, setUserDegree] = useState('B.Tech Computer Science');
  const [userSkillFilter, setUserSkillFilter] = useState('AI Agents / Python');

  // Handlers
  const toggleLike = (id: string) => {
    setLikedArticles(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedArticles(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSaveJob = (id: string) => {
    setSavedJobs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Filtered lists based on global search & category selection
  const filteredNews = MOCK_TECH_NEWS.filter(n => {
    const matchesCategory = selectedCategory === 'ALL' || n.category === selectedCategory;
    const matchesSearch = n.headline.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const filteredHiring = MOCK_HIRING_COMPANIES.filter(c => {
    return c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
           c.currentlyHiringFor.some(role => role.toLowerCase().includes(searchQuery.toLowerCase())) ||
           c.location.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20 px-4 sm:px-6">
      {/* Hero Header & Search Bar */}
      <header className="space-y-6 pt-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-black uppercase tracking-widest mb-1">
              <Sparkles size={16} />
              <span>Vizag.live Career Intelligence Hub</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight uppercase text-slate-900 dark:text-white">
              Tech, Careers & AI Discover
            </h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
              LinkedIn + Hacker News + TechCrunch + Indeed for Students & Developers
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsCMSOpen(true)}
              className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-black uppercase tracking-wider hover:opacity-90 transition-all flex items-center gap-2"
            >
              <Zap size={14} />
              <span>Admin CMS</span>
            </button>
          </div>
        </div>

        {/* Global Search Bar */}
        <CivicCard className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Global Search: Jobs, Companies, News, Skills, Internships, Hackathons..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                selectedCategory === 'ALL'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              All Topics
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </CivicCard>
      </header>

      {/* Personalized Feed Banner */}
      <div className="p-4 bg-gradient-to-r from-indigo-900 to-purple-900 text-white rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-400 shrink-0">
            <Sliders size={20} />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Personalized Feed Active</div>
            <div className="text-xs font-bold mt-0.5">
              Customized for <span className="underline decoration-amber-400 decoration-2">{userDegree}</span> • Preferred: <span className="text-amber-300">{userSkillFilter}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-black uppercase tracking-wider">
            Edit Preferences
          </button>
        </div>
      </div>

      {/* SECTION 1: WEEKLY TECH NEWS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Rss className="text-indigo-600" size={20} />
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
              Section 1 • Weekly Tech News & AI Discover
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            {filteredNews.length} Verified Cards
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((news) => {
            const isLiked = likedArticles[news.id];
            const isBookmarked = bookmarkedArticles[news.id];

            return (
              <CivicCard key={news.id} className="flex flex-col justify-between overflow-hidden group hover:shadow-xl transition-all">
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img 
                      src={news.image} 
                      alt={news.headline} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-slate-900/80 backdrop-blur-md text-white rounded-lg text-[9px] font-black uppercase tracking-wider">
                      {news.category}
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                      <span>{news.source}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {news.publishedDate}</span>
                    </div>

                    <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 transition-colors">
                      {news.headline}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {news.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {news.tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-[9px] font-bold">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Article Footer & Actions */}
                <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-slate-500">
                  <a 
                    href={news.readMoreUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <span>Read More</span>
                    <ExternalLink size={12} />
                  </a>

                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => toggleLike(news.id)}
                      className={`flex items-center gap-1 transition-colors ${isLiked ? 'text-rose-500' : 'hover:text-rose-500'}`}
                    >
                      <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                      <span className="text-[10px]">{news.likesCount + (isLiked ? 1 : 0)}</span>
                    </button>

                    <button 
                      onClick={() => toggleBookmark(news.id)}
                      className={`transition-colors ${isBookmarked ? 'text-indigo-600' : 'hover:text-indigo-600'}`}
                    >
                      <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              </CivicCard>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: WEEKLY HIRING COMPANIES */}
      <section className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="text-indigo-600" size={20} />
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
              Section 2 • Weekly Hiring Companies
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Direct Career Openings
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHiring.map((comp) => {
            const isSaved = savedJobs[comp.id];

            return (
              <CivicCard key={comp.id} className="p-6 space-y-4 relative flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 p-2 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                        <img src={comp.logo} alt={comp.companyName} className="max-h-full max-w-full object-contain" />
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900 dark:text-white text-base">{comp.companyName}</h3>
                        <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 text-[10px] font-black uppercase tracking-wider rounded">
                          {comp.openPositionsCount} Open Positions
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={() => toggleSaveJob(comp.id)}
                      className={`p-1.5 rounded-lg border text-slate-400 hover:text-indigo-600 transition-colors ${
                        isSaved ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Currently Hiring For:</div>
                    <ul className="space-y-1">
                      {comp.currentlyHiringFor.map((role, i) => (
                        <li key={i} className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                          <span>{role}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl text-[11px] font-bold text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800/80">
                    <div>
                      <div className="text-[9px] text-slate-400 uppercase">Work Mode</div>
                      <div>{comp.workMode} • {comp.location.split('/')[0]}</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400 uppercase">Est. Compensation</div>
                      <div className="text-indigo-600 dark:text-indigo-400">{comp.salaryRange}</div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <a
                    href={comp.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-center rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-indigo-600/20"
                  >
                    Apply Now
                  </a>
                </div>
              </CivicCard>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: TRENDING SKILLS */}
      <section className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="text-indigo-600" size={20} />
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
              Section 3 • Trending Skills & Learning Metrics
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Market Demands
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_SKILL_TRENDS.map((sk) => (
            <CivicCard key={sk.id} className="p-6 space-y-4 border-l-4 border-l-indigo-600">
              <div className="flex justify-between items-start">
                <div>
                  <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 rounded text-[9px] font-black uppercase tracking-wider">
                    {sk.demandTrend}
                  </span>
                  <h3 className="font-black text-slate-900 dark:text-white text-base mt-1">{sk.skillName}</h3>
                </div>
                <div className="text-right">
                  <div className="text-xs font-black text-emerald-600">{sk.averageSalary}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase">Avg Pay</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-600 dark:text-slate-400">
                <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <div className="text-[9px] text-slate-400 uppercase">Difficulty</div>
                  <div>{sk.difficulty}</div>
                </div>
                <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <div className="text-[9px] text-slate-400 uppercase">Est. Learning Time</div>
                  <div>{sk.learningTime}</div>
                </div>
              </div>

              <div className="text-[11px]">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Top Hiring Tech Leaders: </span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{sk.topCompaniesHiring.join(', ')}</span>
              </div>
            </CivicCard>
          ))}
        </div>
      </section>

      {/* SECTION 4: WEEKLY LAYOFFS */}
      <section className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="text-rose-500" size={20} />
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
              Section 4 • Verified Layoff Intelligence
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Official Filings Only
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MOCK_LAYOFF_REPORTS.map((lay) => (
            <CivicCard key={lay.id} className="p-6 space-y-4 border-l-4 border-l-rose-500">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 p-2 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                    <img src={lay.companyLogo} alt={lay.companyName} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 dark:text-white text-base">{lay.companyName}</h3>
                    <span className="text-xs font-bold text-slate-400">{lay.industry} • {lay.date}</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 rounded text-[10px] font-black uppercase tracking-wider">
                  ~{lay.estimatedEmployees} Affected
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <strong className="text-slate-700 dark:text-slate-300">Departments: </strong>
                  <span className="text-slate-500">{lay.departmentsAffected.join(', ')}</span>
                </div>
                <div>
                  <strong className="text-slate-700 dark:text-slate-300">Verified Context: </strong>
                  <span className="text-slate-500">{lay.reason}</span>
                </div>
              </div>

              <div className="pt-2 text-[10px] font-bold text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <span>Source: {lay.verifiedSource}</span>
                <span className="text-emerald-600 flex items-center gap-1"><CheckCircle2 size={12} /> Verified</span>
              </div>
            </CivicCard>
          ))}
        </div>
      </section>

      {/* SECTION 5: CAREER INSIGHTS */}
      <section className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="text-indigo-600" size={20} />
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
              Section 5 • Career Insights, Hackathons & Internships
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_CAREER_INSIGHTS.map((ins) => (
            <CivicCard key={ins.id} className="p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 rounded-lg text-[9px] font-black uppercase tracking-wider">
                  {ins.badge}
                </span>
                <h3 className="font-black text-slate-900 dark:text-white text-base leading-snug">{ins.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{ins.description}</p>

                <div className="space-y-1.5 pt-2">
                  {ins.metrics.map((m, idx) => (
                    <div key={idx} className="flex justify-between text-xs font-bold border-b border-slate-100 dark:border-slate-800/60 pb-1">
                      <span className="text-slate-500">{m.label}</span>
                      <span className="text-indigo-600 dark:text-indigo-400">{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black uppercase tracking-wider transition-colors">
                {ins.actionText}
              </button>
            </CivicCard>
          ))}
        </div>
      </section>

      {/* Floating AI Assistant Widget */}
      <AICareerAssistant />

      {/* Admin CMS Modal */}
      <AdminCMSModal isOpen={isCMSOpen} onClose={() => setIsCMSOpen(false)} />
    </div>
  );
}
