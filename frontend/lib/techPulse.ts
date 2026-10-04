// Tech & AI Pulse feed (/data/tech_pulse.json), written by
// backend/scripts/tech_pulse.py on a schedule. Every item is a real, dated
// article. Freshness is checked again here so a feed that stopped updating
// shows an empty section rather than old news (docs/DATA_STANDARDS.md).

export const TECH_PULSE_CATEGORIES = ["safety", "govt", "jobs"] as const;
export type TechPulseCategory = (typeof TECH_PULSE_CATEGORIES)[number];

export interface TechPulseItem {
  id: string;
  category: TechPulseCategory;
  title: string;
  source: string;
  link: string;
  publishedAt: string;
  time: string;
  method: "typesafe" | "keyword";
}

export interface TechPulseFeed {
  region: string;
  regionName: string;
  generatedAt: string;
  maxAgeDays: number;
  categories: Partial<Record<TechPulseCategory, TechPulseItem[]>>;
}

const FEED_URL = "/data/tech_pulse.json";
const DEFAULT_MAX_AGE_DAYS = 14;
const DAY_MS = 86_400_000;

export async function loadTechPulse(): Promise<TechPulseFeed | null> {
  try {
    const response = await fetch(FEED_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as TechPulseFeed;
  } catch (error: unknown) {
    console.error("Could not load the Tech & AI Pulse feed:", error);
    return null;
  }
}

export function freshItems(
  feed: TechPulseFeed | null | undefined,
  now: Date = new Date()
): Record<TechPulseCategory, TechPulseItem[]> {
  const maxAgeDays = Number(feed?.maxAgeDays) || DEFAULT_MAX_AGE_DAYS;
  const cutoff = now.getTime() - maxAgeDays * DAY_MS;
  const categories = feed && typeof feed.categories === "object" ? feed.categories : {};

  const pick = (category: TechPulseCategory): TechPulseItem[] => {
    const items = categories[category];
    if (!Array.isArray(items)) return [];
    return items.filter((item) => {
      const published = Date.parse(item?.publishedAt);
      return !Number.isNaN(published) && published >= cutoff;
    });
  };

  return { safety: pick("safety"), govt: pick("govt"), jobs: pick("jobs") };
}
