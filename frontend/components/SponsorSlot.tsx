import Link from 'next/link';
import { Megaphone, ArrowUpRight } from 'lucide-react';
import { sponsors, type SponsorSlotKey } from '@/lib/data/partners';

// A paid sponsor card when the slot is sold, otherwise a house card that
// invites local businesses to advertise. Nothing here is ever unlabelled.
export default function SponsorSlot({ slot, className = '' }: { slot: SponsorSlotKey; className?: string }) {
  const sponsor = sponsors[slot];
  const shell = `block rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vizag-green ${className}`;

  if (sponsor) {
    return (
      <a
        href={sponsor.href} target="_blank" rel="sponsored noopener noreferrer"
        className={`${shell} border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 hover:border-amber-400`}
      >
        <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">Sponsored</span>
        <p className="mt-1 font-bold text-slate-900 dark:text-white">{sponsor.name}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">{sponsor.tagline}</p>
        <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400">
          {sponsor.cta} <ArrowUpRight size={12} />
        </span>
      </a>
    );
  }

  return (
    <Link
      href="/advertise"
      className={`${shell} group border-dashed border-slate-300 dark:border-white/15 hover:border-vizag-green hover:bg-slate-50 dark:hover:bg-white/[0.03]`}
    >
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 shrink-0 rounded-lg bg-vizag-green/10 text-vizag-green flex items-center justify-center">
          <Megaphone size={18} />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">Your business here</p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Reach people in Vizag checking rates and local news. Clearly labelled, area by area.
          </p>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-vizag-green group-hover:underline">
            Advertise on Vizag.live <ArrowUpRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  );
}
