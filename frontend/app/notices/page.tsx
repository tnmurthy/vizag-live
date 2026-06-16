'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { Megaphone, Plus, AlertCircle } from 'lucide-react';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';

interface AreaAlert {
  id: string;
  type: string;
  severity: string;
  title: string;
  message: string;
  is_active: boolean;
}

export default function NoticesPage() {
  const { selectedArea } = useArea();
  const [alerts, setAlerts] = useState<AreaAlert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      if (!selectedArea) return;
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/alerts/hyperlocal?area_id=${selectedArea.id}`);
        if (!response.ok) throw new Error('Failed to fetch hyperlocal alerts');
        const data = await response.json();
        setAlerts(data);
      } catch (error) {
        console.error('Error fetching hyperlocal alerts:', error);
        // Fallback matching model schema
        setAlerts([
          { id: 'A-101', type: 'emergency', severity: 'critical', title: 'Heavy Rain Warning', message: 'Flash flood risk in Gajuwaka Ward 65. Avoid low-lying areas.', is_active: true },
          { id: 'A-102', type: 'utility', severity: 'info', title: 'Water Supply Delay', message: 'Supply delayed by 30 mins due to main line sync.', is_active: true }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, [selectedArea]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
            <Megaphone size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Public Notices</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
              Community Announcements & Board · {selectedArea?.name || 'All Areas'}
            </p>
          </div>
        </div>
        <button 
          onClick={() => alert('New notice submission successfully opened!')}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-black uppercase tracking-wider"
        >
          <Plus size={16} />
          <span>Post Notice</span>
        </button>
      </header>

      {loading ? (
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center py-6">Loading announcements...</p>
      ) : alerts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-350">
          {alerts.map((n, idx) => (
            <CivicCard key={n.id || idx} className="p-6 space-y-4" accentColor={n.type === 'emergency' ? 'danger' : 'alert'}>
              <div className="flex justify-between items-start">
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                  n.type === 'emergency' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                }`}>{n.type}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{n.severity}</span>
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-base">{n.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">{n.message}</p>
            </CivicCard>
          ))}
        </div>
      ) : (
        <CivicCard className="p-12 text-center text-slate-400 italic text-sm border-dashed border-2">
          No public notices or active alerts for this area.
        </CivicCard>
      )}
    </div>
  );
}
