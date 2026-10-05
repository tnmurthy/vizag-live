// Paid sponsor placements, keyed by slot. Empty until a real sponsor signs:
// never list a business here without a paid deal, and every entry is shown
// labelled "Sponsored" (docs/DATA_STANDARDS.md).

export interface Sponsor {
  name: string;
  tagline: string;
  href: string;
  cta: string;
}

export type SponsorSlotKey = 'home_sidebar' | 'market_rates';

export const sponsors: Partial<Record<SponsorSlotKey, Sponsor>> = {};
