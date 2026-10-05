"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, Droplets, Zap, Car, BarChart3, AlertTriangle, Hammer, FileText, FileSearch, Newspaper, Bot, Briefcase, Cpu, Map, ShieldAlert, Users, Wheat, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { useArea } from "@/lib/AreaContext";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { selectedArea } = useArea();

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-mobile-menu', handleOpen);
    return () => window.removeEventListener('open-mobile-menu', handleOpen);
  }, []);

  const menuSections = [
    {
      title: "Daily Life",
      items: [
        { name: "Water Supply", href: "/water", icon: Droplets },
        { name: "Power Status", href: "/power", icon: Zap },
        { name: "Transport", href: "/transport", icon: Car },
        { name: "Market Rates", href: "/market-rates", icon: BarChart3 },
        { name: "Daily Panchang", href: "/panchang", icon: Calendar },
      ]
    },
    {
      title: "Civic Action",
      items: [
        { name: "Report Issue", href: "/report", icon: AlertTriangle },
        { name: "Ward Scorecards", href: "/councillors", icon: Users },
        { name: "Petitions & Action", href: "/participate", icon: FileText },
        { name: "Public Works", href: "/public-works", icon: Hammer },
        { name: "Govt Schemes", href: "/schemes", icon: FileSearch },
      ]
    },
    {
      title: "Intelligence",
      items: [
        { name: "Local News", href: "/news", icon: Newspaper },
        { name: "Career Hub", href: "/jobs", icon: Briefcase },
        { name: "Tech & AI Pulse", href: "/tech-pulse", icon: Cpu },
        { name: "AI Assistant", href: "/ai-assistant", icon: Bot },
      ]
    },
    {
      title: "My Area",
      items: [
        { name: "District Dashboard", href: `/${selectedArea?.slug || 'visakhapatnam'}`, icon: Map },
        { name: "Official Alerts", href: "/notices", icon: AlertTriangle },
        { name: "Emergency SOS", href: "/sos", icon: ShieldAlert },
        { name: "Farmers Portal", href: "/farmers", icon: Wheat },
      ]
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={() => setIsOpen(false)}
      />
      
      {/* Drawer */}
      <div className="relative w-4/5 max-w-sm h-full bg-white dark:bg-dark-bg shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col">
        <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-white/5">
          <span className="font-black tracking-tight text-lg">Menu</span>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <div className="space-y-6">
            {menuSections.map((section, i) => (
              <div key={i}>
                <h4 className="heading-section text-slate-500 mb-3">{section.title}</h4>
                <div className="space-y-1">
                  {section.items.map((item, j) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={j}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center text-vizag-green">
                          <Icon size={18} />
                        </div>
                        <span className="font-bold text-sm">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
