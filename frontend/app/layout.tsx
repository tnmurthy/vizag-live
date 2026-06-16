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
import { Search } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vizag.live 2.0 | Civic Intelligence Portal",
  description: "Official hyper-local intelligence dashboard for Vizag citizens. Live updates on water, power, transport, and verified civic news.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TL.live",
  },
  openGraph: {
    title: "Vizag.live 2.0",
    description: "Your comprehensive civic dashboard for Vizag.",
    url: "https://vizag.live",
    siteName: "Vizag.live",
    images: [
      {
        url: "https://vizag.live/og-image.jpg",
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
    images: ["https://vizag.live/og-image.jpg"],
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
                    <span className="w-8 h-8 rounded bg-vizag-green text-white flex items-center justify-center text-xs">TL</span>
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
                   </nav>
               </div>
               
               <div className="flex items-center gap-2 sm:gap-4">
                  {/* Search Bar (Desktop only) */}
                  <div className="hidden md:flex relative group">
                    <input 
                      type="text" 
                      placeholder="Search..." 
                      className="bg-slate-100 dark:bg-white/5 border border-transparent focus:border-vizag-green focus:ring-1 focus:ring-vizag-green rounded-full py-1.5 pl-9 pr-4 text-sm w-48 transition-all group-hover:bg-slate-200 dark:group-hover:bg-white/10"
                    />
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>
                  
                  <ThemeToggle />
                  <LanguageSwitcher />
               </div>
            </header>

            <main className="container mx-auto px-4 py-8 pb-28 md:pb-10 max-w-7xl">
              {children}
            </main>

            <Footer />
            <BottomNav />
            
          </AreaProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
