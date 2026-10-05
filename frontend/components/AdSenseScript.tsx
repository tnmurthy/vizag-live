'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { ADSENSE_CLIENT, isAdFreeRoute } from '@/lib/ads';

// Loads AdSense Auto ads, which place units themselves once the site is
// approved. Pages in AD_FREE_PREFIXES never load the script.
export default function AdSenseScript() {
  const pathname = usePathname();
  if (isAdFreeRoute(pathname)) return null;
  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
