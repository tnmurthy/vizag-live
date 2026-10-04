"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import {
  freshItems,
  loadTechPulse,
  type TechPulseCategory,
  type TechPulseFeed,
  type TechPulseItem,
} from "@/lib/techPulse";

interface SectionMeta {
  key: TechPulseCategory;
  title: string;
  blurb: string;
  accent: string;
}

const SECTIONS: SectionMeta[] = [
  { key: "safety", title: "Digital safety", blurb: "AI scams, cyber fraud and police advisories.", accent: "border-t-red-500" },
  { key: "govt", title: "Government & AI", blurb: "State technology programmes, policy and investment.", accent: "border-t-sky-500" },
  { key: "jobs", title: "Jobs & skills", blurb: "Tech hiring, layoffs and skilling programmes.", accent: "border-t-emerald-500" },
];

function StoryRow({ item }: { item: TechPulseItem }) {
  return (
    <li>
      <a
        href={item.link}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex gap-3 rounded-xl px-3 py-3 -mx-3 hover:bg-slate-50 dark:hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-vizag-green transition-colors"
      >
        <span className="flex-1">
          <span className="block font-semibold leading-snug text-slate-900 dark:text-white group-hover:text-vizag-green">
            {item.title}
          </span>
          <span className="block mt-1 text-xs text-slate-500 dark:text-slate-400">
            {item.source} · {item.time}
          </span>
        </span>
        <ExternalLink size={14} className="mt-1 shrink-0 text-slate-400" aria-hidden="true" />
      </a>
    </li>
  );
}

function Section({ meta, items, loading }: { meta: SectionMeta; items: TechPulseItem[]; loading: boolean }) {
  return (
    <section
      aria-labelledby={`tp-${meta.key}`}
      className={`rounded-2xl border border-slate-200 dark:border-white/10 border-t-4 ${meta.accent} bg-white dark:bg-slate-900 p-6 shadow-sm`}
    >
      <h2 id={`tp-${meta.key}`} className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
        {meta.title}
      </h2>
      <p className="text-sm mt-1 mb-4 text-slate-500 dark:text-slate-400">{meta.blurb}</p>
      {loading && <p className="text-sm text-slate-500">Loading…</p>}
      {!loading && items.length === 0 && (
        <p role="status" className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-4 text-sm text-slate-600 dark:text-slate-300">
          No local stories in this section in the last two weeks.
        </p>
      )}
      {!loading && items.length > 0 && (
        <ul className="divide-y divide-slate-100 dark:divide-white/5">
          {items.map((item) => (
            <StoryRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default function TechPulseFeedView() {
  const [feed, setFeed] = useState<TechPulseFeed | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    loadTechPulse().then((data) => {
      if (active) setFeed(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const loading = feed === undefined;
  const items = freshItems(feed);

  return (
    <>
      {feed === null && (
        <p role="status" className="text-sm text-amber-700 dark:text-amber-300">
          This feed could not be loaded right now.{" "}
          <Link href="/news" className="underline">Read the latest news</Link> instead.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        {SECTIONS.map((meta) => (
          <Section key={meta.key} meta={meta} items={items[meta.key]} loading={loading} />
        ))}
      </div>
    </>
  );
}
