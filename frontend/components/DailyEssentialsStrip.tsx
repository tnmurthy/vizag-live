"use client";

import { useState, useEffect } from "react";
import { Flame, Droplet, Zap, CircleDollarSign } from "lucide-react";
import { cn, getBackendUrl } from "@/lib/utils";

import { getBackendUrl } from '@/lib/utils';

export default function DailyEssentialsStrip() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/pulse/rates/daily?city=Visakhapatnam`);
        if (!response.ok) throw new Error('Failed to fetch daily rates');
        const data = await response.json();
        
        const newItems = [];
        if (data.gold) {
          newItems.push({ label: `Gold ${data.gold.purity}`, value: `₹${data.gold.price_per_10g.toLocaleString()}`, trend: "neutral", change: "0%", icon: CircleDollarSign, color: "text-amber-500" });
        } else {
          newItems.push({ label: "Gold 24K", value: "₹72,450", trend: "up", change: "1.2%", icon: CircleDollarSign, color: "text-amber-500" });
        }
        
        if (data.fuel) {
          newItems.push({ label: "Petrol", value: `₹${data.fuel.petrol_price}`, trend: "neutral", change: "0%", icon: Flame, color: "text-red-500" });
          newItems.push({ label: "Diesel", value: `₹${data.fuel.diesel_price}`, trend: "neutral", change: "0%", icon: Droplet, color: "text-blue-500" });
        } else {
          newItems.push({ label: "Petrol", value: "₹109.66", trend: "neutral", change: "0%", icon: Flame, color: "text-red-500" });
          newItems.push({ label: "Diesel", value: "₹97.82", trend: "down", change: "0.4%", icon: Droplet, color: "text-blue-500" });
        }
        
        // Add hardcoded fallbacks for LPG/Silver for now as they aren't in the API yet
        newItems.push({ label: "LPG (14kg)", value: "₹905.00", trend: "neutral", change: "0%", icon: Zap, color: "text-emerald-500" });
        newItems.push({ label: "Silver", value: "₹91,200", trend: "up", change: "2.1%", icon: CircleDollarSign, color: "text-slate-400" });

        setItems(newItems);
      } catch (error) {
        console.error('Error fetching daily rates:', error);
        // Fallback items
        setItems([
          { label: "Gold 24K", value: "₹72,450", trend: "up", change: "1.2%", icon: CircleDollarSign, color: "text-amber-500" },
          { label: "Petrol", value: "₹109.66", trend: "neutral", change: "0%", icon: Flame, color: "text-red-500" },
          { label: "Diesel", value: "₹97.82", trend: "down", change: "0.4%", icon: Droplet, color: "text-blue-500" },
          { label: "LPG (14kg)", value: "₹905.00", trend: "neutral", change: "0%", icon: Zap, color: "text-emerald-500" },
          { label: "Silver", value: "₹91,200", trend: "up", change: "2.1%", icon: CircleDollarSign, color: "text-slate-400" },
        ]);
      }
    };

    fetchRates();
  }, []);

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="heading-section text-slate-500">Daily Essentials</h3>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar px-1">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="min-w-[140px] bg-white dark:bg-dark-bg border border-slate-200 dark:border-white/10 rounded-xl p-3 flex flex-col hover:border-slate-300 dark:hover:border-white/20 transition-colors shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div className={cn("p-1.5 rounded-lg bg-slate-50 dark:bg-white/5", item.color)}>
                  <Icon size={16} />
                </div>
                {item.trend !== "neutral" && (
                  <span className={cn(
                    "text-[10px] font-bold px-1.5 py-0.5 rounded",
                    item.trend === "up" ? "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400" : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  )}>
                    {item.trend === "up" ? "↑" : "↓"} {item.change}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.label}</span>
              <span className="font-black text-slate-900 dark:text-white mt-0.5">{item.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
