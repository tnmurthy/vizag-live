'use client';

import Link from "next/link";
import { Droplets, Zap, Car, AlertTriangle, FileText, Bot, Briefcase, ShieldAlert, Hammer, BarChart3, Calendar, Wheat } from "lucide-react";
import CivicCard from "./ui/CivicCard";
import { useLocale } from "@/lib/LocaleContext";

export default function QuickAccessGrid() {
  const { t } = useLocale();

  const actions = [
    { key: "water_status",   icon: Droplets,     href: "/water",        color: "text-blue-500",   bg: "bg-blue-50 dark:bg-blue-500/10",   live: true  },
    { key: "power_cuts",     icon: Zap,          href: "/power",        color: "text-amber-500",  bg: "bg-amber-50 dark:bg-amber-500/10", live: true  },
    { key: "transport",      icon: Car,          href: "/transport",    color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10", live: true },
    { key: "market_rates",   icon: BarChart3,    href: "/market-rates", color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-500/10" },
    { key: "farmers_portal", icon: Wheat,        href: "/farmers",      color: "text-green-600",  bg: "bg-green-50 dark:bg-green-600/10"  },
    { key: "panchang",       icon: Calendar,     href: "/panchang",     color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10"},
    { key: "schemes",        icon: FileText,     href: "/schemes",      color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-500/10"},
    { key: "report_issue",   icon: AlertTriangle,href: "/report",       color: "text-red-500",    bg: "bg-red-50 dark:bg-red-500/10"     },
    { key: "career_hub",     icon: Briefcase,    href: "/jobs",         color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-500/10", live: true },
    { key: "public_works",   icon: Hammer,       href: "/public-works", color: "text-slate-500",  bg: "bg-slate-50 dark:bg-slate-500/10" },
    { key: "ai_assistant",   icon: Bot,          href: "/ai-assistant", color: "text-violet-500", bg: "bg-violet-50 dark:bg-violet-500/10"},
    { key: "emergency_sos",  icon: ShieldAlert,  href: "/sos",          color: "text-rose-500",   bg: "bg-rose-50 dark:bg-rose-500/10",  live: true  },
  ] as { key: string; icon: any; href: string; color: string; bg: string; live?: boolean }[];

  return (
    <CivicCard title="Quick Access">
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
        {actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.key}
              href={action.href}
              className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border border-slate-100 dark:border-white/5 hover:border-slate-200 dark:hover:border-white/10 hover:shadow-md hover:-translate-y-0.5 dark:hover:bg-white/[0.02] transition-all duration-200 group"
            >
              <div className="relative">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-[10px] ${action.bg} ${action.color} flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-110 transition-transform`}>
                  <Icon size={20} className="sm:w-6 sm:h-6" />
                </div>
                {action.live && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-dark-bg animate-pulse-live" />
                )}
              </div>
              <span className="text-[10px] sm:text-xs font-bold text-center text-slate-700 dark:text-slate-300 leading-tight">
                {t(action.key)}
              </span>
            </Link>
          );
        })}
      </div>
    </CivicCard>
  );
}
