'use client';

import { useState, useEffect } from 'react';
import { useArea } from '@/lib/AreaContext';
import CivicCard from './ui/CivicCard';
import { AlertTriangle, X } from 'lucide-react';
import Badge from './ui/Badge';
import WhatsAppShareButton from './WhatsAppShareButton';

export default function AlertBanner() {
  const { selectedArea } = useArea();
  const [alert, setAlert] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Mocking API fetch
    const mockAlert = {
      id: 'A-101',
      severity: 'critical',
      title: 'HEAVY RAIN WARNING',
      message: `Flash flood risk in ${selectedArea?.name || 'GVMC area'}. Avoid low-lying areas.`,
      is_active: true
    };
    
    setAlert(mockAlert);
    setIsVisible(true);
  }, [selectedArea]);

  if (!alert || !alert.is_active || !isVisible) return null;

  return (
    <div className="mb-6 animate-banner-in">
      <CivicCard 
        variant="alert" 
        size="compact"
        accentColor={alert.severity === 'critical' ? 'danger' : 'alert'}
        className="relative overflow-hidden"
      >
        <div className="flex items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-2 rounded-full ${
              alert.severity === 'critical' ? 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400 animate-pulse-live' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400'
            }`}>
              <AlertTriangle size={20} strokeWidth={2.5} />
            </div>
            <div className="pt-1 sm:pt-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge color={alert.severity === 'critical' ? 'red' : 'amber'} className="animate-blink">
                  {alert.severity}
                </Badge>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {selectedArea?.name || 'Vizag'}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                {alert.title}: <span className="font-medium text-slate-700 dark:text-slate-300 ml-1">{alert.message}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <WhatsAppShareButton
              title={alert.title}
              summary={alert.message}
              category="Emergency Alert"
              area={selectedArea?.name || 'Visakhapatnam'}
              compact={true}
            />
            <button 
              onClick={() => setIsVisible(false)}
              className="p-1.5 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors shrink-0"
              aria-label="Dismiss alert"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      </CivicCard>
    </div>
  );
}
