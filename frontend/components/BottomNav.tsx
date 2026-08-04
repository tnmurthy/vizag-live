"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, Grid3x3, AlertCircle, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/LocaleContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useLocale();

  const navItems = [
    { key: "nav_home",     href: "/",       icon: Home },
    { key: "nav_news",     href: "/news",   icon: Newspaper },
    { key: "nav_services", href: "/schemes",icon: Grid3x3 },
    { key: "nav_report",   href: "/report", icon: AlertCircle },
    { key: "nav_menu",     href: "#menu",   icon: MoreHorizontal, isAction: true },
  ];

  return (
    <nav className="fixed bottom-0 w-full z-50 md:hidden bg-white/80 dark:bg-dark-bg/80 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 pb-safe">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href && !item.isAction;

          return (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
                isActive ? "text-vizag-green" : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              )}
              onClick={(e) => {
                if (item.isAction) {
                  e.preventDefault();
                  // Dispatch custom event to open MobileMenu
                  window.dispatchEvent(new CustomEvent('open-mobile-menu'));
                }
              }}
            >
              <div className="relative">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                {isActive && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-vizag-green animate-pulse" />
                )}
              </div>
              <span className="text-[10px] font-bold tracking-wide">{t(item.key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
