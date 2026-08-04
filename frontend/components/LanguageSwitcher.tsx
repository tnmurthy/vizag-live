'use client';

import { useLocale } from '@/lib/LocaleContext';

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  return (
    <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-lg border border-slate-200 dark:border-white/10">
      {[
        { code: 'en', label: 'English', short: 'EN' },
        { code: 'te', label: 'తెలుగు', short: 'తె' },
        { code: 'ur', label: 'اردو', short: 'اردو' }
      ].map((lang) => (
        <button
          key={lang.code}
          onClick={() => setLocale(lang.code as any)}
          className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${
            locale === lang.code 
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10' 
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white'
          }`}
          title={lang.label}
        >
          <span className="hidden sm:inline">{lang.label}</span>
          <span className="sm:hidden">{lang.short}</span>
        </button>
      ))}
    </div>
  );
}
