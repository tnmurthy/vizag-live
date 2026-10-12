import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OG_IMAGE, PAGE_KEYS, pageMeta } from '../../lib/pageMeta';

const APP = join(__dirname, '..', '..', 'app');

describe('per-page metadata', () => {
  it('every entry matches a real route', () => {
    for (const key of PAGE_KEYS) expect(existsSync(join(APP, key, 'page.tsx')), key).toBe(true);
  });

  it('every top-level route has its own title', () => {
    const routes = readdirSync(APP, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('(') && existsSync(join(APP, d.name, 'page.tsx')))
      .map((d) => d.name);
    for (const route of routes) {
      const files = ['page.tsx', 'layout.tsx'].map((f) => join(APP, route, f)).filter(existsSync);
      const hasMeta = files.some((f) => /export const metadata|generateMetadata/.test(readFileSync(f, 'utf8')));
      expect(hasMeta, `${route} has no metadata`).toBe(true);
    }
  });

  it('gives each page a canonical URL and a description of search-snippet length', () => {
    for (const key of PAGE_KEYS) {
      const meta = pageMeta(key);
      expect(meta.alternates?.canonical).toBe(`https://www.vizag.live/${key}`);
      const len = String(meta.description).length;
      expect(len, key).toBeGreaterThan(20);
      expect(len, key).toBeLessThanOrEqual(160);
    }
  });

  it('never calls the site official', () => {
    const root = readFileSync(join(APP, 'layout.tsx'), 'utf8');
    expect(root).not.toMatch(/description: "Official/);
  });

  it('keeps the share image on every page, and the image exists', () => {
    for (const key of PAGE_KEYS) expect(pageMeta(key).openGraph?.images, key).toEqual([OG_IMAGE]);
    expect(existsSync(join(__dirname, '..', '..', 'public', 'og-image.png'))).toBe(true);
    expect(readFileSync(join(APP, 'layout.tsx'), 'utf8')).not.toMatch(/og-image\.jpg/);
  });

  it('layout branding displays VL badge and includes Tech Pulse in nav (VZ-18)', () => {
    const layout = readFileSync(join(APP, 'layout.tsx'), 'utf8');
    expect(layout).toContain('>VL</span>');
    expect(layout).not.toContain('>TL</span>');
    expect(layout).toContain('href="/tech-pulse"');
  });
});
