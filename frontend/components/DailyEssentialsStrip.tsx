"use client";

import { useState, useEffect } from "react";
import { Flame, Droplet, Zap, CircleDollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { cn, getBackendUrl, getCityFromArea } from "@/lib/utils";
import { useArea } from "@/lib/AreaContext";

import WhatsAppShareButton from "./WhatsAppShareButton";

export default function DailyEssentialsStrip() {
  const { selectedArea } = useArea();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const city = getCityFromArea(selectedArea);
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/pulse/rates/daily?city=${city}`);
        if (!response.ok) throw new Error('Failed to fetch daily rates');
        const data = await response.json();
        
        const newItems = [];
        if (data.gold) {
          newItems.push({ label: `Gold ${data.gold.purity}`, value: `₹${data.gold.price_per_10g.toLocaleString()}`, trend: "neutral", change: "0%", icon: CircleDollarSign, color: "text-amber-500" });
          if (data.gold.silver_rate) {
            newItems.push({ label: "Silver (1kg)", value: `₹${data.gold.silver_rate.toLocaleString()}`, trend: "neutral", change: "0%", icon: CircleDollarSign, color: "text-slate-400" });
          }
        } else {
          newItems.push({ label: "Gold 24K", value: "₹72,450", trend: "up", change: "1.2%", icon: CircleDollarSign, color: "text-amber-500" });
          newItems.push({ label: "Silver", value: "₹91,200", trend: "up", change: "2.1%", icon: CircleDollarSign, color: "text-slate-400" });
        }
        
        if (data.fuel) {
          newItems.push({ label: "Petrol", value: `₹${data.fuel.petrol_price}`, trend: "neutral", change: "0%", icon: Flame, color: "text-red-500" });
          newItems.push({ label: "Diesel", value: `₹${data.fuel.diesel_price}`, trend: "neutral", change: "0%", icon: Droplet, color: "text-blue-500" });
          if (data.fuel.cng_price) {
            newItems.push({ label: "CNG", value: `₹${data.fuel.cng_price}`, trend: "neutral", change: "0%", icon: Zap, color: "text-blue-400" });
          }
          if (data.fuel.lpg_price) {
            newItems.push({ label: "LPG (14kg)", value: `₹${data.fuel.lpg_price}`, trend: "neutral", change: "0%", icon: Zap, color: "text-emerald-500" });
          }
        } else {
          newItems.push({ label: "Petrol", value: "₹109.66", trend: "neutral", change: "0%", icon: Flame, color: "text-red-500" });
          newItems.push({ label: "Diesel", value: "₹97.82", trend: "down", change: "0.4%", icon: Droplet, color: "text-blue-500" });
          newItems.push({ label: "LPG (14kg)", value: "₹905.00", trend: "neutral", change: "0%", icon: Zap, color: "text-emerald-500" });
        }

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
  }, [selectedArea]);

  return (
    <div className="mb-8 overflow-hidden">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="heading-section text-slate-500">Daily Essentials</h3>
        <WhatsAppShareButton
          title="Today's Gold, Silver & Fuel Rates in Vizag"
          summary={items.slice(0, 3).map(i => `${i.label}: ${i.value}`).join(' | ')}
          category="Daily Rates"
          area={selectedArea?.name || 'Visakhapatnam'}
          url="https://www.vizag.live"
          compact={true}
        />
      </div>
      <div className="flex gap-4 overflow-x-auto pb-3 custom-scrollbar px-1">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="min-w-[148px] bg-white dark:bg-dark-bg border border-slate-200 dark:border-white/10 rounded-xl p-3.5 flex flex-col hover:border-slate-300 dark:hover:border-white/20 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div className={cn("p-1.5 rounded-lg bg-slate-50 dark:bg-white/5", item.color)}>
                  <Icon size={16} />
                </div>
                {item.trend !== "neutral" && (
                  <span className={cn(
                    "inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-black text-white",
                    item.trend === "up" ? "bg-red-500" : "bg-emerald-500"
                  )}>
                    {item.trend === "up"
                      ? <TrendingUp size={9} />
                      : <TrendingDown size={9} />}
                    {item.change}
                  </span>
                )}
              </div>
              <span className="font-black text-xl text-slate-900 dark:text-white leading-none">{item.value}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
