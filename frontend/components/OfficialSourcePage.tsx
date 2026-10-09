import Link from 'next/link';
import CivicCard from '@/components/ui/CivicCard';

// A page whose data we don't hold yet. These pages used to show invented
// records (court cases, pollution fines, vessels, tax dues, layoffs, ...) as
// real (VL-TL44); they now say so plainly and send people to the authority
// that publishes the real thing.

export interface SourceLink {
  name: string;
  href: string;
  what: string;
}

interface OfficialSourcePageProps {
  title: string;
  intro: string;
  sources: SourceLink[];
}

export default function OfficialSourcePage({ title, intro, sources }: OfficialSourcePageProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
        <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">{title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">{intro}</p>
      </header>

      {sources.length > 0 && (
        <div className="space-y-3">
          {sources.map((source) => {
            const isInternal = source.href.startsWith('/');
            const body = (
              <CivicCard className="p-5 transition-colors hover:border-vizag-green/40">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {source.name}{isInternal ? '' : ' ↗'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{source.what}</p>
              </CivicCard>
            );
            return isInternal ? (
              <Link key={source.href} href={source.href} className="block">{body}</Link>
            ) : (
              <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer" className="block">
                {body}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
