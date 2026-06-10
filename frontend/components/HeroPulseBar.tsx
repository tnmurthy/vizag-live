"use client";

import { useEffect, useState } from "react";
import { Cloud, Sun, Droplets, MapPin, Wind } from "lucide-react";
import { useArea } from "@/lib/AreaContext";
import Badge from "./ui/Badge";
import Skeleton from "./ui/Skeleton";

export default function HeroPulseBar() {
  const { selectedArea } = useArea();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const bgGradient =
    hour < 6  ? "from-indigo-950 via-purple-900 to-slate-900" :
    hour < 11 ? "from-rose-900 via-orange-800 to-amber-800" :
    hour < 17 ? "from-sky-900 via-blue-900 to-slate-900" :
    hour < 20 ? "from-orange-900 via-rose-900 to-purple-950" :
                "from-slate-950 via-indigo-950 to-slate-900";

  useEffect(() => {
    // In real app, fetch from /api/v2/civic/pulse/environment
    setTimeout(() => {
      setData({
        temp: 34,
        aqi: 142,
        aqiStatus: "Moderate",
        condition: "Partly Cloudy",
      });
      setLoading(false);
    }, 800);
  }, [selectedArea]);

  if (loading) {
    return <Skeleton className="h-16 w-full rounded-2xl mb-6" />;
  }

  return (
    <div className={`bg-gradient-to-r ${bgGradient} rounded-2xl p-4 sm:p-5 mb-6 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700`}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
          <Cloud className="text-white" size={24} />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-black tracking-tight flex items-center gap-2">
            {greeting}, {selectedArea?.name || "Vizag"}
          </h2>
          <p className="text-xs font-medium text-slate-300 uppercase tracking-widest flex items-center gap-2 mt-1">
            <MapPin size={12} /> Live Environment Pulse
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6 bg-white/5 p-3 rounded-xl backdrop-blur-md border border-white/10 w-full sm:w-auto overflow-x-auto custom-scrollbar">
        <div className="flex items-center gap-2 min-w-max">
          <Sun size={18} className="text-amber-400" />
          <span className="font-bold text-xl tracking-tight">{data.temp}°C</span>
          <span className="text-xs text-slate-400 uppercase tracking-widest ml-1">{data.condition}</span>
        </div>
        
        <div className="w-px h-8 bg-white/20 hidden sm:block"></div>
        
        <div className="flex items-center gap-2 min-w-max">
          <Wind size={18} className="text-blue-300" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">AQI</span>
            <span className="font-bold text-base leading-none">{data.aqi}</span>
          </div>
          <Badge color={data.aqi > 100 ? "amber" : "green"} className="ml-2 border-none">
            {data.aqiStatus}
          </Badge>
        </div>
      </div>
    </div>
  );
}
