import Script from "next/script";

/**
 * Cookieless analytics via Plausible (no consent banner needed for it).
 * Renders nothing until NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set, because the
 * domain must first be added to a Plausible account. The script follows
 * client-side route changes on its own.
 */
export default function PlausibleAnalytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  if (!domain) return null;
  return <Script defer data-domain={domain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />;
}
