import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AreaProvider } from "@/lib/AreaContext";
import { LocaleProvider } from "@/lib/LocaleContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Link from "next/link";
import PWAHandler from "@/components/PWAHandler";
import PushNotifier from "@/components/PushNotifier";
import ThemeToggle from "@/components/ThemeToggle";
import BottomNav from "@/components/BottomNav";
import MobileMenu from "@/components/MobileMenu";
import Footer from "@/components/Footer";
import OnboardingModal from "@/components/OnboardingModal";
import GoogleAnalytics, { GTMNoScript } from "@/components/GoogleAnalytics";
import HeaderSearch from "@/components/HeaderSearch";
import { Analytics } from "@vercel/analytics/react";
import PlausibleAnalytics from "@/components/PlausibleAnalytics";
import AdSenseScript from "@/components/AdSenseScript";
import { ADSENSE_CLIENT } from "@/lib/ads";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.vizag.live"),
  title: {
    default: "Vizag.live | Visakhapatnam rates, alerts, news and civic services",
    template: "%s | Vizag.live",
  },
  description: "Visakhapatnam dashboard: gold, fuel and mandi prices, official weather and disaster alerts, local news and civic services. Not a government website.",
  // './' resolves against each page's own URL, so pages without their own canonical (e.g. the client-side home page) still get a self-referencing one.
  alternates: { canonical: "./" },
  manifest: "/manifest.json",
  other: { "google-adsense-account": ADSENSE_CLIENT },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Vizag.live",
  },
  openGraph: {
    title: "Vizag.live 2.0",
    description: "Your comprehensive civic dashboard for Vizag.",
    url: "https://www.vizag.live",
    siteName: "Vizag.live",
    images: [
      {
        url: "https://www.vizag.live/og-image.png",
        width: 1200,
        height: 630,
        alt: "Vizag.live Civic Portal",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vizag.live 2.0",
    description: "The next-generation civic portal for Vizag citizens.",
    images: ["https://www.vizag.live/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-white min-h-screen transition-colors duration-300`}>
        <GTMNoScript />
        <GoogleAnalytics />
        <LocaleProvider>
          <AreaProvider>
            <PWAHandler />
            <PushNotifier />
            <OnboardingModal />
            
            {/* Mobile Drawer Navigation */}
            <MobileMenu />
            
            {/* Sticky Professional Header */}
            <header className="sticky top-0 z-[100] w-full bg-white/90 dark:bg-dark-bg/90 backdrop-blur-md border-b border-slate-200 dark:border-white/10 shadow-sm px-4 h-16 flex items-center justify-between">
               <div className="flex items-center gap-6">
                  <Link href="/" className="text-xl font-black tracking-tighter text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-8 h-8 rounded bg-vizag-green text-white flex items-center justify-center text-xs">VL</span>
                    <span className="hidden sm:inline">VIZAG.LIVE</span>
                  </Link>
                  
                  {/* Desktop Mega-Menu */}
                   <nav className="hidden lg:flex items-center gap-5 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      <Link href="/news" className="hover:text-vizag-green transition-colors">News</Link>
                      <Link href="/market-rates" className="hover:text-vizag-green transition-colors">Market Rates</Link>
                      <Link href="/farmers" className="hover:text-vizag-green transition-colors">Farmers</Link>
                      <Link href="/schemes" className="hover:text-vizag-green transition-colors">Schemes</Link>
                      <Link href="/jobs" className="hover:text-vizag-green transition-colors">Jobs</Link>
                      <Link href="/panchang" className="hover:text-vizag-green transition-colors">Panchang</Link>
                      <Link href="/tech-pulse" className="hover:text-vizag-green transition-colors">Tech Pulse</Link>
                   </nav>
               </div>
               
               <div className="flex items-center gap-2 sm:gap-4">
                  {/* Search Bar (Desktop only) */}
                  <HeaderSearch />
                  
                  <ThemeToggle />
                  <LanguageSwitcher />
               </div>
            </header>

            <main className="container mx-auto px-4 py-8 pb-28 md:pb-10 max-w-7xl">
              {children}
            </main>

            <Footer />
            <BottomNav />
            <Analytics />
            <PlausibleAnalytics />
            <AdSenseScript />
          </AreaProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
