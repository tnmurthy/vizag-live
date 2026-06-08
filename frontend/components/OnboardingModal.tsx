"use client";

import { useState, useEffect } from "react";
import { useArea } from "@/lib/AreaContext";
import { useLocale } from "@/lib/LocaleContext";
import { Check, MapPin, Globe, ShieldCheck } from "lucide-react";
import Button from "@/components/ui/Button";

const DISTRICS = [
  { id: "all", name: "Andhra Pradesh" },
  { id: "srikakulam", name: "Srikakulam" },
  { id: "parvathipuram_manyam", name: "Parvathipuram Manyam" },
  { id: "vizianagaram", name: "Vizianagaram" },
  { id: "visakhapatnam", name: "Visakhapatnam" },
  { id: "alluri_sitharama_raju", name: "Alluri Sitharama Raju" },
  { id: "anakapalli", name: "Anakapalli" },
  { id: "kakinada", name: "Kakinada" },
  { id: "east_godavari", name: "East Godavari" },
  { id: "konaseema", name: "Dr. B.R. Ambedkar Konaseema" },
  { id: "eluru", name: "Eluru" },
  { id: "west_godavari", name: "West Godavari" },
  { id: "ntr", name: "NTR" },
  { id: "krishna", name: "Krishna" },
  { id: "palnadu", name: "Palnadu" },
  { id: "guntur", name: "Guntur" },
  { id: "bapatla", name: "Bapatla" },
  { id: "prakasam", name: "Prakasam" },
  { id: "spsr_nellore", name: "SPSR Nellore" },
  { id: "kurnool", name: "Kurnool" },
  { id: "nandyal", name: "Nandyal" },
  { id: "anantapur", name: "Anantapur" },
  { id: "sri_sathya_sai", name: "Sri Sathya Sai" },
  { id: "ysr_kadapa", name: "YSR Kadapa" },
  { id: "annamayya", name: "Annamayya" },
  { id: "tirupati", name: "Tirupati" },
  { id: "chittoor", name: "Chittoor" },
];

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "te", name: "తెలుగు" },
  { code: "ur", name: "اردو" },
];

export default function OnboardingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const { selectedArea, setArea } = useArea();
  const { locale: currentLocale, setLocale: changeLanguage } = useLocale();

  useEffect(() => {
    // Check if onboarding has been completed
    const hasOnboarded = localStorage.getItem("civic_onboarded");
    if (!hasOnboarded) {
      setIsOpen(true);
    }
  }, []);

  const handleComplete = () => {
    localStorage.setItem("civic_onboarded", "true");
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-500">
      <div className="w-full max-w-md my-auto bg-white dark:bg-dark-bg rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-white/10 flex flex-col animate-in zoom-in-95 duration-500 delay-100">
        
        {/* Header */}
        <div className="p-8 text-center bg-gradient-to-br from-blue-50 to-emerald-50 dark:from-blue-900/20 dark:to-emerald-900/20 border-b border-slate-100 dark:border-white/5">
          <div className="w-16 h-16 mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-white/10 flex items-center justify-center mb-6 relative">
            <span className="text-3xl">🏛️</span>
            <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center text-white">
              <ShieldCheck size={12} />
            </div>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">
            {step === 1 ? "Welcome to Vizag" : "Personalize"}
          </h2>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-2 uppercase tracking-widest">
            {step === 1 ? "The next-generation civic portal" : "Choose your district & language"}
          </p>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 bg-white dark:bg-dark-bg">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Hyperlocal Data</h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">Live updates on water, power, and transport for your exact district.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">AI-Verified News</h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">A clean, verified civic intelligence feed with no clickbait.</p>
                </div>
              </div>

              <Button variant="primary" className="w-full mt-4" onClick={() => setStep(2)}>
                Get Started
              </Button>
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
              {/* Language Selection */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Globe size={12} /> Select Language
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code as any)}
                      className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                        currentLocale === lang.code 
                          ? "bg-blue-500 text-white border-blue-600 shadow-md" 
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-blue-300 dark:hover:border-white/20"
                      }`}
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* District Selection */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <MapPin size={12} /> Select District
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                  {DISTRICS.map(district => (
                    <button
                      key={district.id}
                      onClick={() => setArea(district as any)}
                      className={`py-3 px-4 rounded-xl border text-xs font-bold uppercase tracking-widest text-left transition-all flex justify-between items-center ${
                        selectedArea?.id === district.id 
                          ? "bg-emerald-500 text-white border-emerald-600 shadow-md" 
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-emerald-300 dark:hover:border-white/20"
                      }`}
                    >
                      {district.name}
                      {selectedArea?.id === district.id && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>

              <Button variant="primary" className="w-full" onClick={handleComplete}>
                Complete Setup
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
