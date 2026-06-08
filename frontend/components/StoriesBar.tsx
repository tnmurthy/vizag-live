"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Play } from "lucide-react";
import { cn } from "@/lib/utils";

// Mock data based on v1 stories
const districts = [
  { id: 1, name: "Hyderabad", image: "https://picsum.photos/seed/hyd/200/200", hasUnseen: true },
  { id: 2, name: "Warangal", image: "https://picsum.photos/seed/war/200/200", hasUnseen: true },
  { id: 3, name: "Karimnagar", image: "https://picsum.photos/seed/kar/200/200", hasUnseen: false },
  { id: 4, name: "Nizamabad", image: "https://picsum.photos/seed/niz/200/200", hasUnseen: false },
  { id: 5, name: "Khammam", image: "https://picsum.photos/seed/kha/200/200", hasUnseen: false },
];

export default function StoriesBar() {
  const [activeStory, setActiveStory] = useState<number | null>(null);

  return (
    <div className="mb-8 animate-in fade-in duration-500 delay-150">
      <h3 className="heading-section text-slate-500 mb-3 px-1">District Updates</h3>
      <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar px-1">
        {districts.map((d) => (
          <div key={d.id} className="flex flex-col items-center gap-2 cursor-pointer group min-w-max" onClick={() => setActiveStory(d.id)}>
            <div className={cn(
              "p-1 rounded-full transition-all duration-300",
              d.hasUnseen ? "bg-gradient-to-tr from-telangana-green to-emerald-300" : "bg-slate-200 dark:bg-white/10",
              "group-hover:scale-105"
            )}>
              <div className="w-16 h-16 rounded-full border-2 border-white dark:border-dark-bg overflow-hidden relative bg-slate-100">
                <Image 
                  src={d.image} 
                  alt={d.name} 
                  fill 
                  className="object-cover"
                  sizes="64px"
                />
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 text-center">{d.name}</span>
          </div>
        ))}
      </div>

      {activeStory && (
        <div className="fixed inset-0 z-[300] bg-black/95 backdrop-blur-xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
          <div className="absolute top-0 left-0 w-full p-4 flex items-center justify-between z-10">
            <div className="flex gap-1 flex-1 mr-4">
              <div className="h-1 bg-white/20 rounded-full flex-1 overflow-hidden">
                <div className="h-full bg-white w-full animate-[typewriter_8s_linear_forwards]" />
              </div>
            </div>
            <button onClick={() => setActiveStory(null)} className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20">
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-white text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4 bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
              {districts.find(d => d.id === activeStory)?.name} Update
            </span>
            <h2 className="text-2xl md:text-4xl font-black mb-6 leading-tight">New Metro Line Extension Approved</h2>
            <p className="text-slate-300 md:text-lg max-w-md mx-auto mb-8">
              The cabinet has approved the 12km extension connecting major IT corridors to the existing network.
            </p>
            <button className="px-6 py-3 rounded-full bg-white text-black font-bold flex items-center gap-2 hover:scale-105 transition-transform">
              <Play size={16} className="fill-current" /> Read Full Story
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
