// Google AdSense publisher shared with telangana.live. It is public by design
// (it also appears in /ads.txt), so it lives here rather than in an env var.
export const ADSENSE_CLIENT = 'ca-pub-9647354789964102';

// No ads where people go in an emergency or to read official notices.
const AD_FREE_PREFIXES = ['/sos', '/notices', '/hospitals', '/pharmacy', '/beach-safety', '/tidal'];

export function isAdFreeRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return AD_FREE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
