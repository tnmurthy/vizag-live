'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import { useArea } from '@/lib/AreaContext';
import { getBackendUrl } from '@/lib/utils';
import DataUnavailable from '@/components/ui/DataUnavailable';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function HospitalsPage() {
  const { selectedArea } = useArea();
  const [hospitals, setHospitals] = useState<any[]>([]);
  // Starts empty: the old defaults showed invented stock (e.g. 35 units O+).
  const [bloodStock, setBloodStock] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchHospitals = async () => {
      if (!selectedArea) return;
      setLoading(true);
      try {
        const backendUrl = getBackendUrl();
        const res = await fetch(`${backendUrl}/api/v2/civic/pulse/healthcare?area_id=${selectedArea.id}`);
        if (!res.ok) throw new Error('Failed to fetch healthcare facilities');
        const data = await res.json();
        setHospitals(Array.isArray(data) ? data : []);
        setBloodStock({});

        // Aggregate blood stock
        if (Array.isArray(data) && data.length > 0) {
          const aggregatedStock: Record<string, number> = {};
          data.forEach((h: any) => {
            if (h.blood_stock) {
              Object.keys(h.blood_stock).forEach(bg => {
                aggregatedStock[bg] = (aggregatedStock[bg] || 0) + h.blood_stock[bg];
              });
            }
          });
          setBloodStock(aggregatedStock);
        }
      } catch (e) {
        console.error('Failed to load hospital data', e);
        setHospitals([]);
        setBloodStock({});
      } finally {
        setLoading(false);
      }
    };

    fetchHospitals();
  }, [selectedArea]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Healthcare Facilities</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Local Health Centers & Emergency Contacts · {selectedArea?.name || 'your area'}
          </p>
        </div>
        {/* Real registration happens on the national portal; this site used to
            show "Donor Registration successfully initiated!" and do nothing. */}
        <a
          href="https://eraktkosh.mohfw.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-red-600 text-white rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-red-700 transition-all"
        >
          🩸 Register as Donor (e-RaktKosh)
        </a>
      </header>

      {/* Hospital Bed Counts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <CivicCard className="col-span-2 p-12 text-center text-slate-400 italic text-sm">
            Loading healthcare facilities…
          </CivicCard>
        ) : hospitals.length === 0 ? (
          <DataUnavailable
            className="col-span-2"
            what="Hospitals and bed availability"
            hint="In a medical emergency, call 108."
          />
        ) : (
          hospitals.map((h, idx) => (
            <CivicCard key={h.id || idx} className="p-6 space-y-3" accentColor="civic">
              <div>
                <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 rounded text-[9px] font-black uppercase tracking-wider">{h.type}</span>
                <h3 className="font-black text-slate-900 dark:text-white text-base mt-2">{h.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">{h.address}</p>
              </div>
              
              {/* Bed Availability */}
              {(h.icu_beds_available !== undefined) && (
                <div className="flex gap-2 mt-3">
                  <div className="flex-1 bg-rose-50 dark:bg-rose-950/30 rounded p-2 text-center">
                    <p className="text-[10px] uppercase font-bold text-rose-500">ICU</p>
                    <p className="font-black text-rose-700 dark:text-rose-400">{h.icu_beds_available} beds</p>
                  </div>
                  <div className="flex-1 bg-emerald-50 dark:bg-emerald-950/30 rounded p-2 text-center">
                    <p className="text-[10px] uppercase font-bold text-emerald-500">General</p>
                    <p className="font-black text-emerald-700 dark:text-emerald-400">{h.general_beds_available} beds</p>
                  </div>
                </div>
              )}

              <div className="border-t pt-3 flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
                <span>📞 {h.phone}</span>
                <span>🕒 {h.timings}</span>
              </div>
            </CivicCard>
          ))
        )}
      </div>

      {/* Blood Bank Stock Table: only with real data */}
      {!loading && Object.keys(bloodStock).length === 0 ? (
        <DataUnavailable
          what="Blood bank stock"
          hint="Call the blood bank to confirm availability before travelling."
        />
      ) : (
      <CivicCard className="p-6 space-y-4" accentColor="alert">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-500">Aggregated Blood Bank Stock</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {BLOOD_GROUPS.map(g => (
                  <th key={g} className="text-center pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">{g}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {BLOOD_GROUPS.map(g => (
                  <td key={g} className="text-center py-3 font-black text-slate-700 dark:text-slate-200">
                    <span className={`px-2 py-1 rounded-md text-xs ${bloodStock[g] < 5 ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                      {bloodStock[g] || 0} Units
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest text-right">Live Feed</p>
        </div>
      </CivicCard>
      )}
    </div>
  );
}
