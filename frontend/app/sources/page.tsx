import CivicCard from '@/components/ui/CivicCard';
import { DATA_SOURCES, CORRECTIONS } from '@/lib/data/dataSources';

export default function SourcesPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <header>
        <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Where our data comes from</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
          Every live figure on Vizag.live, its source and how often it updates. When a source is down we show
          nothing rather than guess.
        </p>
      </header>

      <section aria-labelledby="sources-heading" className="space-y-3">
        <h2 id="sources-heading" className="text-sm font-black uppercase tracking-wider text-slate-500">Sources</h2>
        {DATA_SOURCES.map((s) => (
          <CivicCard key={s.dataset} className="p-5 space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{s.dataset}</h3>
              <span className="text-[11px] text-slate-500">{s.refresh}</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {s.sourceUrl ? (
                <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-vizag-green">{s.source}</a>
              ) : s.source}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{s.notes}</p>
          </CivicCard>
        ))}
      </section>

      <section aria-labelledby="corrections-heading" className="space-y-3">
        <h2 id="corrections-heading" className="text-sm font-black uppercase tracking-wider text-slate-500">Corrections</h2>
        <ul className="space-y-2">
          {CORRECTIONS.map((c) => (
            <li key={c.what} className="text-sm text-slate-700 dark:text-slate-300">
              <span className="text-slate-500 mr-2">{c.date}</span>{c.what}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
