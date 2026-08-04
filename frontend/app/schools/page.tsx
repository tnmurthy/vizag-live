'use client';

import { useState, useEffect, useCallback } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Stat from '@/components/ui/Stat';
import Badge from '@/components/ui/Badge';
import {
  GraduationCap, Search, Users, Building2, BookOpen,
  UserCheck, ChevronDown, X, ExternalLink, RefreshCw,
} from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface School {
  id: string;
  udise_code: string;
  school_name: string;
  management: string;
  management_group: string;   // govt | aided | private | central
  school_category: string;
  school_level: string;       // primary | upper_primary | secondary | senior_secondary
  medium: string;
  gender_type: string;        // co_ed | boys | girls
  total_enrolment: number;
  total_teachers: number;
  pass_percentage: number | null;
  block_name: string;
  village: string;
  academic_year: string;
}

interface SchoolStats {
  total_schools: number;
  govt_schools: number;
  aided_schools: number;
  private_schools: number;
  govt_percentage: number;
  total_enrolled: number;
  total_teachers: number;
  avg_teachers_per_school: number;
  student_teacher_ratio: number | null;
  avg_pass_percentage: number | null;
}

// ---------------------------------------------------------------------------
// Static filter options
// ---------------------------------------------------------------------------
const MANAGEMENT_OPTS = [
  { value: '', label: 'All Management' },
  { value: 'govt', label: 'Government' },
  { value: 'aided', label: 'Govt Aided' },
  { value: 'private', label: 'Private' },
  { value: 'central', label: 'Central Govt' },
];

const LEVEL_OPTS = [
  { value: '', label: 'All Levels' },
  { value: 'primary', label: 'Primary (1–5)' },
  { value: 'upper_primary', label: 'Upper Primary (1–8)' },
  { value: 'secondary', label: 'Secondary (9–10)' },
  { value: 'senior_secondary', label: 'Sr Secondary (11–12)' },
];

const MEDIUM_OPTS = [
  { value: '', label: 'All Mediums' },
  { value: 'Telugu', label: 'Telugu' },
  { value: 'English', label: 'English' },
  { value: 'Urdu', label: 'Urdu' },
  { value: 'Hindi', label: 'Hindi' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const MGMT_COLORS: Record<string, string> = {
  govt: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  aided: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400',
  private: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  central: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
};

const MGMT_LABELS: Record<string, string> = {
  govt: 'Govt',
  aided: 'Aided',
  private: 'Private',
  central: 'Central',
};

const LEVEL_LABELS: Record<string, string> = {
  primary: 'Primary',
  upper_primary: 'U. Primary',
  secondary: 'Secondary',
  senior_secondary: 'Sr. Secondary',
};

const GENDER_LABELS: Record<string, string> = {
  co_ed: 'Co-ed',
  boys: 'Boys',
  girls: 'Girls',
};

function SelectFilter({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none pl-3 pr-8 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={12}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function SchoolsPage() {
  const [stats, setStats] = useState<SchoolStats | null>(null);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [management, setManagement] = useState('');
  const [level, setLevel] = useState('');
  const [medium, setMedium] = useState('');
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 60;

  const backendUrl = getBackendUrl();

  // Fetch aggregate stats once
  useEffect(() => {
    setStatsLoading(true);
    fetch(`${backendUrl}/api/v2/civic/schools/stats`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => d && setStats(d))
      .catch(console.error)
      .finally(() => setStatsLoading(false));
  }, []);

  // Fetch school list on filter change (debounced via useCallback + useEffect)
  const fetchSchools = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(page * PAGE_SIZE),
      });
      if (management) params.set('management', management);
      if (level) params.set('level', level);
      if (medium) params.set('medium', medium);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`${backendUrl}/api/v2/civic/schools?${params}`);
      if (res.ok) setSchools(await res.json());
    } catch (err) {
      console.error('Failed to fetch schools:', err);
    } finally {
      setLoading(false);
    }
  }, [management, level, medium, search, page]);

  useEffect(() => {
    const t = setTimeout(fetchSchools, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [fetchSchools]);

  const clearFilters = () => {
    setSearch('');
    setManagement('');
    setLevel('');
    setMedium('');
    setPage(0);
  };

  const hasFilters = !!(search || management || level || medium);

  const formatNumber = (n: number) =>
    new Intl.NumberFormat('en-IN').format(n);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
          <GraduationCap size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">
            Schools
          </h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            UDISE+ School Data — Visakhapatnam District
          </p>
        </div>
      </header>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <CivicCard accentColor="civic" size="compact">
          {statsLoading ? (
            <div className="h-10 animate-pulse bg-slate-100 dark:bg-slate-800 rounded" />
          ) : (
            <Stat
              label="Total Schools"
              value={stats ? formatNumber(stats.total_schools) : '—'}
            />
          )}
        </CivicCard>
        <CivicCard accentColor="success" size="compact">
          {statsLoading ? (
            <div className="h-10 animate-pulse bg-slate-100 dark:bg-slate-800 rounded" />
          ) : (
            <Stat
              label="Govt Schools"
              value={stats ? `${stats.govt_schools}` : '—'}
              trendValue={stats ? `${stats.govt_percentage}%` : undefined}
              trend="neutral"
            />
          )}
        </CivicCard>
        <CivicCard accentColor="alert" size="compact">
          {statsLoading ? (
            <div className="h-10 animate-pulse bg-slate-100 dark:bg-slate-800 rounded" />
          ) : (
            <Stat
              label="Total Enrolled"
              value={stats ? formatNumber(stats.total_enrolled) : '—'}
            />
          )}
        </CivicCard>
        <CivicCard size="compact">
          {statsLoading ? (
            <div className="h-10 animate-pulse bg-slate-100 dark:bg-slate-800 rounded" />
          ) : (
            <Stat
              label="Student : Teacher"
              value={stats?.student_teacher_ratio ? `${stats.student_teacher_ratio} : 1` : '—'}
            />
          )}
        </CivicCard>
      </div>

      {/* School list */}
      <CivicCard accentColor="civic">
        {/* Filters header */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <SelectFilter value={management} onChange={(v) => { setManagement(v); setPage(0); }} options={MANAGEMENT_OPTS} />
            <SelectFilter value={level} onChange={(v) => { setLevel(v); setPage(0); }} options={LEVEL_OPTS} />
            <SelectFilter value={medium} onChange={(v) => { setMedium(v); setPage(0); }} options={MEDIUM_OPTS} />
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-[10px] font-bold text-red-500 hover:text-red-700 dark:text-red-400 uppercase tracking-widest transition-colors"
              >
                <X size={10} /> Clear
              </button>
            )}
            <button
              onClick={fetchSchools}
              className="ml-auto flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search school name…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            ))}
          </div>
        ) : schools.length > 0 ? (
          <>
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100 dark:border-white/5">
                    <th className="pb-3 pr-4 pl-1">School</th>
                    <th className="pb-3 pr-4">Level</th>
                    <th className="pb-3 pr-4">Medium</th>
                    <th className="pb-3 pr-4 text-right">Enrolled</th>
                    <th className="pb-3 pr-4 text-right">Teachers</th>
                    <th className="pb-3 pr-1 text-right">Pass %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                  {schools.map((school) => (
                    <tr
                      key={school.id}
                      className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3 pr-4 pl-1">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-xs leading-snug">
                            {school.school_name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${MGMT_COLORS[school.management_group] ?? MGMT_COLORS.private}`}
                            >
                              {MGMT_LABELS[school.management_group] ?? school.management_group}
                            </span>
                            {school.gender_type && school.gender_type !== 'co_ed' && (
                              <span className="text-[9px] font-bold text-slate-400 uppercase">
                                {GENDER_LABELS[school.gender_type]}
                              </span>
                            )}
                            {school.block_name && (
                              <span className="text-[9px] text-slate-400 truncate max-w-[80px]">
                                {school.block_name}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {LEVEL_LABELS[school.school_level] ?? school.school_level}
                      </td>
                      <td className="py-3 pr-4 text-[10px] text-slate-500 dark:text-slate-400">
                        {school.medium || '—'}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                        {school.total_enrolment > 0
                          ? formatNumber(school.total_enrolment)
                          : '—'}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                        {school.total_teachers > 0 ? school.total_teachers : '—'}
                      </td>
                      <td className="py-3 pr-1 text-right font-mono font-black text-xs">
                        {school.pass_percentage != null ? (
                          <span
                            className={
                              school.pass_percentage >= 90
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : school.pass_percentage >= 70
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-red-500 dark:text-red-400'
                            }
                          >
                            {school.pass_percentage.toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400">
              <span>
                Showing {page * PAGE_SIZE + 1}–{page * PAGE_SIZE + schools.length}
                {hasFilters ? ' (filtered)' : ''}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1 rounded-lg border border-slate-200 dark:border-white/10 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors font-bold"
                >
                  ← Prev
                </button>
                <button
                  disabled={schools.length < PAGE_SIZE}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 rounded-lg border border-slate-200 dark:border-white/10 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors font-bold"
                >
                  Next →
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-16 text-slate-400 dark:text-slate-500">
            <GraduationCap size={48} className="mx-auto mb-4 opacity-30" />
            {hasFilters ? (
              <>
                <p className="text-sm font-bold">No schools match your filters</p>
                <button
                  onClick={clearFilters}
                  className="mt-2 text-xs text-blue-500 hover:underline"
                >
                  Clear filters
                </button>
              </>
            ) : (
              <>
                <p className="text-sm font-bold">No school data yet</p>
                <p className="text-xs mt-1 italic max-w-xs mx-auto">
                  Set UDISE_RESOURCE_ID in .env and run the ingestion engine to import
                  UDISE+ school records.
                </p>
                <a
                  href="https://data.gov.in/catalog/school-report-cards"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-3 text-xs text-blue-500 hover:underline"
                >
                  Find UDISE+ resource on data.gov.in <ExternalLink size={10} />
                </a>
              </>
            )}
          </div>
        )}
      </CivicCard>

      {/* Data source note */}
      <p className="text-center text-[10px] text-slate-400 dark:text-slate-600">
        Source: UDISE+ (Unified District Information System for Education) via{' '}
        <a
          href="https://data.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:underline"
        >
          data.gov.in
        </a>
        {' '}· Updated annually after July
      </p>
    </div>
  );
}
