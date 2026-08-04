'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

/**
 * Desktop search bar in the sticky header.
 * Navigates to /search?q=<query> on submit.
 * Extracted as a Client Component so the root layout can remain a Server Component
 * (required for Next.js metadata exports).
 */
export default function HeaderSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="hidden md:flex relative group"
      role="search"
      aria-label="Site search"
    >
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search Vizag.live…"
        aria-label="Search"
        className="bg-slate-100 dark:bg-white/5 border border-transparent focus:border-vizag-green focus:ring-1 focus:ring-vizag-green rounded-full py-1.5 pl-9 pr-4 text-sm w-48 transition-all group-hover:bg-slate-200 dark:group-hover:bg-white/10"
      />
      <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2" aria-label="Submit search">
        <Search size={16} className="text-slate-400" />
      </button>
    </form>
  );
}
