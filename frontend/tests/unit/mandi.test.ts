import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isCurrent, type MandiSnapshot } from '../../lib/mandi';

// VL-TL49: mandi prices come from the daily Agmarknet snapshot written by
// backend/scripts/mandi_sync.py. The old agent called a data.gov.in API that
// is unavailable; the widget fell back to "Tomato ₹32/kg" as "verified" rates.

const ROOT = join(__dirname, '..', '..');
const snapshot = JSON.parse(readFileSync(join(ROOT, 'public', 'data', 'mandi.json'), 'utf8')) as MandiSnapshot;

describe('mandi snapshot', () => {
  it('is for Andhra Pradesh and names its source', () => {
    expect(snapshot.state).toBe('Andhra Pradesh');
    expect(snapshot.sourceUrl).toBe('https://agmarknet.gov.in/');
    expect(snapshot.fromDate <= snapshot.toDate).toBe(true);
  });

  it('holds only prices inside the sane range', () => {
    for (const row of snapshot.basket) {
      expect(row.price, row.name).toBeGreaterThanOrEqual(100);
      expect(row.price, row.name).toBeLessThanOrEqual(200000);
    }
  });

  it('quotes an MSP crop only when enough was traded', () => {
    for (const row of snapshot.msp) {
      if (row.price != null) expect(row.arrivalTonnes ?? 0, row.name).toBeGreaterThanOrEqual(snapshot.minArrivalTonnes);
    }
  });

  it('is not shown once it is more than a week old', () => {
    const end = new Date(`${snapshot.toDate}T12:00:00+05:30`);
    expect(isCurrent(snapshot, end)).toBe(true);
    expect(isCurrent(snapshot, new Date(end.getTime() + 9 * 24 * 3600 * 1000))).toBe(false);
  });

  it('the dead agent and the widget with a fixed tomato price are gone', () => {
    expect(existsSync(join(ROOT, 'components', 'MandiPricesWidget.tsx'))).toBe(false);
    expect(existsSync(join(ROOT, '..', 'backend', 'agents', 'mandi_scraper.py'))).toBe(false);
  });

  it('the farmers page has no invented advisories or stale season banner', () => {
    const page = readFileSync(join(ROOT, 'app', 'farmers', 'page.tsx'), 'utf8');
    expect(page).not.toMatch(/Fallback advisory|Thiram|expected by June 15|YSR Rythu Bharosa/);
  });
});
