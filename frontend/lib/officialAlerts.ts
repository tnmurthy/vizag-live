// Official disaster alerts for Visakhapatnam (/data/alerts.json), written by
// backend/scripts/sachet_alerts.py from NDMA SACHET (IMD, CWC and AP SDMA).
// Each alert carries the issuing authority's own end time; the page hides it
// once that passes, even if the deployed file is older.

export type AlertSeverity = "critical" | "high" | "medium" | "low";

export interface OfficialAlert {
  id: string;
  type: string;
  severity: AlertSeverity;
  title: string;
  event: string | null;
  message: string;
  area: string;
  issuer: string;
  issuedAt: string | null;
  expiresAt: string;
  link: string;
}

const FEED_URL = "/data/alerts.json";

const IST_TIME = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

export function activeAlerts(alerts: unknown, now: Date = new Date()): OfficialAlert[] {
  if (!Array.isArray(alerts)) return [];
  return alerts.filter((alert): alert is OfficialAlert => {
    const ends = Date.parse((alert as OfficialAlert)?.expiresAt);
    return !Number.isNaN(ends) && ends > now.getTime();
  });
}

export async function loadOfficialAlerts(): Promise<OfficialAlert[] | null> {
  try {
    const response = await fetch(FEED_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return activeAlerts(await response.json());
  } catch (error: unknown) {
    console.error("Could not load official alerts:", error);
    return null;
  }
}

/** "9:30 AM IST" for an ISO timestamp. */
export function istTime(iso: string): string {
  return `${IST_TIME.format(new Date(iso)).toUpperCase()} IST`;
}
