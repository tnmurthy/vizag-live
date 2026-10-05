import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { ADSENSE_CLIENT, isAdFreeRoute } from '../../lib/ads';

describe('isAdFreeRoute', () => {
  it('keeps ads off emergency and official-notice pages', () => {
    for (const path of ['/sos', '/notices', '/hospitals', '/beach-safety/rk-beach']) {
      expect(isAdFreeRoute(path)).toBe(true);
    }
  });

  it('allows ads elsewhere, without matching on a shared prefix', () => {
    for (const path of ['/', '/market-rates', '/news', '/sosx']) {
      expect(isAdFreeRoute(path)).toBe(false);
    }
  });
});

describe('ads.txt', () => {
  it('authorises the same publisher the page loads', () => {
    const adsTxt = readFileSync(new URL('../../public/ads.txt', import.meta.url), 'utf8');
    expect(adsTxt).toContain(`google.com, ${ADSENSE_CLIENT.replace('ca-', '')}, DIRECT`);
  });
});
