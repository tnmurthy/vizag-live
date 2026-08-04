'use client';

import { createContext, useContext, useState, useEffect } from 'react';

type Locale = 'en' | 'te' | 'ur';

interface LocaleContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

const DICTIONARY: Record<Locale, Record<string, string>> = {
  en: {
    // Core nav
    dashboard: "Dashboard",
    water: "Water Supply",
    power: "Power Status",
    jobs: "Career Hub",
    news: "Civic Pulse",
    assistant: "AI Assistant",
    report: "Report Issue",
    sos: "Emergency",
    select_area: "Select Your Area",
    // Bottom nav
    nav_home: "Home",
    nav_news: "News",
    nav_services: "Services",
    nav_report: "Report",
    nav_menu: "Menu",
    // Quick access grid
    water_status: "Water Status",
    power_cuts: "Power Cuts",
    transport: "Transport",
    market_rates: "Market Rates",
    farmers_portal: "Farmers Portal",
    panchang: "Panchang",
    schemes: "Schemes",
    report_issue: "Report Issue",
    career_hub: "Career Hub",
    public_works: "Public Works",
    ai_assistant: "AI Assistant",
    emergency_sos: "Emergency SOS",
    quick_access: "Quick Access",
    // Page / widget labels
    your_ward_updates: "Your Ward Updates",
    full_district_dashboard: "Full District Dashboard",
    interactive_civic_map: "Interactive Civic Map",
    local_sentiment: "Local Sentiment",
    now_viewing: "Now Viewing",
  },
  te: {
    dashboard: "డాష్‌బోర్డ్",
    water: "నీటి సరఫరా",
    power: "విద్యుత్ స్థితి",
    jobs: "కెరీర్ హబ్",
    news: "సివిక్ పల్స్",
    assistant: "AI సహాయకుడు",
    report: "సమస్యను నివేదించండి",
    sos: "అత్యవసర పరిస్థితి",
    select_area: "మీ ప్రాంతాన్ని ఎంచుకోండి",
    nav_home: "హోమ్",
    nav_news: "వార్తలు",
    nav_services: "సేవలు",
    nav_report: "నివేదించు",
    nav_menu: "మెను",
    water_status: "నీటి స్థితి",
    power_cuts: "విద్యుత్ కోతలు",
    transport: "రవాణా",
    market_rates: "మార్కెట్ రేట్లు",
    farmers_portal: "రైతు పోర్టల్",
    panchang: "పంచాంగం",
    schemes: "పథకాలు",
    report_issue: "సమస్య నివేదించు",
    career_hub: "కెరీర్ హబ్",
    public_works: "ప్రజా పనులు",
    ai_assistant: "AI సహాయకుడు",
    emergency_sos: "అత్యవసర SOS",
    quick_access: "త్వరిత యాక్సెస్",
    your_ward_updates: "మీ వార్డు నవీకరణలు",
    full_district_dashboard: "పూర్తి జిల్లా డాష్‌బోర్డ్",
    interactive_civic_map: "ఇంటరాక్టివ్ సివిక్ మ్యాప్",
    local_sentiment: "స్థానిక అభిప్రాయం",
    now_viewing: "ఇప్పుడు చూస్తున్నారు",
  },
  ur: {
    dashboard: "ڈیش بورڈ",
    water: "پانی کی فراہمی",
    power: "بجلی کی صورتحال",
    jobs: "کیریئر حب",
    news: "سوک پلس",
    assistant: "AI اسسٹنٹ",
    report: "مسئلہ رپورٹ کریں",
    sos: "ہنگامی صورتحال",
    select_area: "اپنا علاقہ منتخب کریں",
    nav_home: "ہوم",
    nav_news: "خبریں",
    nav_services: "خدمات",
    nav_report: "رپورٹ",
    nav_menu: "مینو",
    water_status: "پانی کی صورتحال",
    power_cuts: "بجلی بندش",
    transport: "ٹرانسپورٹ",
    market_rates: "مارکیٹ نرخ",
    farmers_portal: "کسان پورٹل",
    panchang: "پنچانگ",
    schemes: "اسکیمیں",
    report_issue: "مسئلہ رپورٹ کریں",
    career_hub: "کیریئر حب",
    public_works: "عوامی کام",
    ai_assistant: "AI اسسٹنٹ",
    emergency_sos: "ہنگامی SOS",
    quick_access: "فوری رسائی",
    your_ward_updates: "آپ کے وارڈ کی اپڈیٹس",
    full_district_dashboard: "مکمل ضلع ڈیش بورڈ",
    interactive_civic_map: "انٹرایکٹیو سوک نقشہ",
    local_sentiment: "مقامی رائے",
    now_viewing: "ابھی دیکھ رہے ہیں",
  }
};

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => {
    const saved = localStorage.getItem('tl-locale') as Locale;
    if (saved && ['en', 'te', 'ur'].includes(saved)) {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem('tl-locale', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ur' ? 'rtl' : 'ltr';
  };

  const t = (key: string) => DICTIONARY[locale][key] || key;

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}
