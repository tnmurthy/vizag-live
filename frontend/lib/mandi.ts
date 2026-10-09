// Andhra Pradesh wholesale (mandi) prices and MSPs from the daily Agmarknet
// snapshot written by backend/scripts/mandi_sync.py (VL-TL49).

export interface BasketRow {
  name: string;
  group: string | null;
  price: number;
  yearAgo: number | null;
  unit: string;
}

export interface MspRow {
  name: string;
  group: string | null;
  msp: number;
  price: number | null;
  arrivalTonnes: number | null;
  reportedDate: string | null;
}

export interface MandiSnapshot {
  updatedAt: string;
  state: string;
  fromDate: string;
  toDate: string;
  source: string;
  sourceUrl: string;
  minArrivalTonnes: number;
  basket: BasketRow[];
  mspSeason: string | null;
  msp: MspRow[];
}

export const MANDI_URL = '/data/mandi.json';
const MAX_AGE_DAYS = 7;

/** A snapshot is shown only while its end date is within a week. */
export function isCurrent(snapshot: Pick<MandiSnapshot, 'toDate'> | null, now: Date = new Date()): boolean {
  if (!snapshot?.toDate) return false;
  const end = new Date(`${snapshot.toDate}T23:59:59+05:30`).getTime();
  return !Number.isNaN(end) && now.getTime() - end <= MAX_AGE_DAYS * 24 * 3600 * 1000;
}

export async function loadMandi(): Promise<MandiSnapshot | null> {
  try {
    const res = await fetch(MANDI_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as MandiSnapshot;
    return isCurrent(data) ? data : null;
  } catch (error: unknown) {
    console.error('Could not load mandi prices:', error);
    return null;
  }
}

export const inr = (n: number): string => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const fmtDate = (iso: string): string =>
  new Date(`${iso}T12:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
