import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// VL-TL44: pages presented made-up records as real: court cases naming a
// private person, pollution fines against named companies, vessel schedules,
// property-tax dues for any door number, layoffs at named companies credited
// to SEC filings, invented SOS numbers, a permanent "HEAVY RAIN WARNING"
// banner, invented "verified" news, random fares and invented project budgets.

const ROOT = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const SOURCE_PAGES = [
  'court', 'pollution', 'port', 'property-tax', 'businesses',
  'labour-rates', 'volunteers', 'jobs', 'public-works', 'fare-calculator',
  // VL-TL45
  'councillors', 'representatives', 'participate', 'water-bill', 'tidal',
];

describe('invented data stays out', () => {
  for (const page of SOURCE_PAGES) {
    it(`/${page} holds no mock records`, () => {
      const source = read(`app/${page}/page.tsx`);
      expect(source).not.toMatch(/MOCK_|Math\.random|Placeholder Owner/);
      expect(source).toMatch(/OfficialSourcePage/);
    });
  }

  it('/port includes official Visakhapatnam Port Authority sources', () => {
    const source = read('app/port/page.tsx');
    expect(source).toContain('vpt.shipping.gov.in');
    expect(source).toContain('Visakhapatnam Port Authority');
  });

  it('mock career data, fake admin panel and canned assistant are gone', () => {
    for (const path of ['lib/data/careerData.ts', 'components/AdminCMSModal.tsx', 'components/AICareerAssistant.tsx', 'components/StoriesBar.tsx']) {
      expect(existsSync(join(ROOT, path)), path).toBe(false);
    }
  });

  it('the SOS page lists no invented local numbers', () => {
    const source = read('app/sos/page.tsx');
    expect(source).not.toMatch(/'0891-23456789'|'0891-98765432'/);
    expect(source).toMatch(/'112'/);
  });

  it('the alert banner shows only official alerts', () => {
    const source = read('components/AlertBanner.tsx');
    expect(source).toMatch(/loadOfficialAlerts/);
    expect(source).not.toMatch(/mockAlert|HEAVY RAIN WARNING/);
  });

  it('news and budget have no invented fallback', () => {
    expect(read('components/HomepageNewsFeed.tsx')).not.toMatch(/id: 'mock\d'|is_verified: true/);
    expect(read('app/budget/page.tsx')).not.toMatch(/allocation_cr: \d+/);
  });

  it('shared news cards carry no "Critical Civic Update" title', () => {
    expect(read('app/news/[id]/opengraph-image.tsx')).not.toMatch(/Critical Civic Update/);
  });

  it('news views show no publisher photos', () => {
    for (const path of ['app/news/page.tsx', 'app/news/[id]/page.tsx', 'components/HomepageNewsFeed.tsx']) {
      const source = read(path);
      expect(source, path).not.toMatch(/<img\b|image_url \||extractImageFromHtml/);
    }
  });
});

describe('VL-TL45 follow-ups', () => {
  it('no page keeps a fixed panchang fallback', () => {
    expect(read('app/panchang/page.tsx')).not.toMatch(/tithi: 'Shukla Dashami'/);
  });

  it('unused widgets with invented data are gone', () => {
    for (const path of ['components/PanchangWidget.tsx', 'components/BudgetWidget.tsx']) {
      expect(existsSync(join(ROOT, path)), path).toBe(false);
    }
  });

  it('/sources lists every dataset and is linked from the footer and sitemap', () => {
    expect(read('components/Footer.tsx')).toContain('href="/sources"');
    expect(read('app/sitemap.ts')).toContain("'/sources'");
    const data = read('lib/data/dataSources.ts');
    for (const ticket of ['VL-TL44', 'VL-TL45']) expect(data).toContain(ticket);
  });
});
