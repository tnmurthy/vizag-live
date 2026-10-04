'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useArea } from '@/lib/AreaContext';
import UpvoteButton from '@/components/UpvoteButton';
import { AlertCircle, Camera, MapPin, CheckCircle2 } from 'lucide-react';
import { getBackendUrl } from '@/lib/utils';

export default function ReportPage() {
  const { selectedArea } = useArea();
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [localReports, setLocalReports] = useState<any[]>([]);

  useEffect(() => {
    const fetchLocalReports = async () => {
      if (!selectedArea) return;
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/v2/civic/reports?area_id=${selectedArea.id}`);
        if (!response.ok) throw new Error('Failed to fetch reports');
        const data = await response.json();
        
        // Transform the data to match the expected format
        const formattedReports = data.map((report: any) => ({
          id: report.id,
          title: report.title,
          category: report.category,
          upvotes: report.upvote_count || 0,
          // Simple "time ago" string based on created_at (mocked for simplicity, could use date-fns)
          time: new Date(report.created_at).toLocaleDateString()
        }));
        
        setLocalReports(formattedReports);
      } catch (error) {
        console.error('Error fetching local reports:', error);
      }
    };

    fetchLocalReports();
  }, [selectedArea, result]); // Re-fetch when a new report is submitted (result changes)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArea) {
      alert('Please select your area on the homepage first.');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const backendUrl = getBackendUrl();
      const response = await fetch(`${backendUrl}/api/v2/civic/report/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          area_id: selectedArea.id
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Submission failed');
      setResult(data);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
      <section className="space-y-8">
        <header className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-vizag-green/10 flex items-center justify-center text-vizag-green shrink-0">
            <AlertCircle size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-slate-900 dark:text-white">REPORT A GRIEVANCE</h1>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">Citizen-led issue tracking with AI routing</p>
          </div>
        </header>

        {!result ? (
          <CivicCard className="p-6 md:p-10 border-t-4 border-t-vizag-green">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">Subject</label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-vizag-green/50 focus:border-vizag-green transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="e.g. Streetlight not working in Lane 4"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">Details</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-vizag-green/50 focus:border-vizag-green transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 custom-scrollbar"
                  placeholder="Describe the issue in detail..."
                />
              </div>

              <div className="flex gap-4 pt-2">
                <Button type="button" variant="secondary" className="flex-1 py-6" leftIcon={<Camera size={20} />}>
                  Add Photo
                </Button>
                <Button type="button" variant="secondary" className="flex-1 py-6" leftIcon={<MapPin size={20} />}>
                  Add Location
                </Button>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/10">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="primary"
                  className="w-full py-4 text-sm"
                  isLoading={isSubmitting}
                >
                  {isSubmitting ? 'AI Analyzing...' : 'Submit Report'}
                </Button>
                <p className="text-center mt-4 flex items-center justify-center gap-2">
                  <Badge variant="aiScore" score={95}>Powered by Civic AI</Badge>
                  <span className="text-[10px] text-slate-400 font-medium">Auto-routes to correct department</span>
                </p>
              </div>
            </form>
          </CivicCard>
        ) : (
          <div className="space-y-6">
            <CivicCard className="p-8 animate-in fade-in slide-in-from-bottom-4 duration-500" accentColor="success" variant="glass">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Grievance Submitted!</h2>
                  <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-tight mt-1">ID: {result.id}</p>
                </div>
                <span className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 shadow-sm border border-emerald-200 dark:border-emerald-500/30">
                  <CheckCircle2 size={28} />
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4 bg-white/50 dark:bg-white/5 p-5 rounded-xl border border-slate-100 dark:border-white/10">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">AI Classification</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between border-b border-slate-100 dark:border-white/5 pb-2">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Category</span>
                      <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{result.classification.category}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 dark:border-white/5 pb-2">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Routed To</span>
                      <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{result.classification.department}</span>
                    </div>
                    <div className="flex justify-between pb-1">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Priority</span>
                      <Badge color={result.classification.priority === 'emergency' ? 'red' : 'green'}>
                        {result.classification.priority}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 bg-white/50 dark:bg-white/5 p-5 rounded-xl border border-slate-100 dark:border-white/10">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">AI Reasoning</h3>
                  <div className="italic text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    &ldquo;{result.classification.reasoning}&rdquo;
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100 dark:border-white/10 flex gap-4">
                <Button onClick={() => setResult(null)} variant="secondary" className="flex-1 py-4">
                  Submit Another
                </Button>
                <Button variant="primary" className="flex-1 py-4">
                  Track Status
                </Button>
              </div>
            </CivicCard>
          </div>
        )}
      </section>

      {/* Community Pulse: Local Grievances Feed */}
      <section className="space-y-6 pt-8 border-t border-slate-200 dark:border-white/10">
         <h2 className="heading-section text-slate-500">Community Pulse: {selectedArea?.name || 'Local'} Issues</h2>
         <div className="grid grid-cols-1 gap-4">
            {localReports.map(report => (
              <CivicCard key={report.id} className="p-5 group hover:border-vizag-green/30 transition-all cursor-pointer">
                 <div className="flex justify-between items-start mb-3">
                    <div className="space-y-2">
                       <Badge color="slate">{report.category}</Badge>
                       <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase leading-tight group-hover:text-vizag-green transition-colors">{report.title}</h3>
                       <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{report.time}</p>
                    </div>
                    <UpvoteButton reportId={report.id} initialCount={report.upvotes} />
                 </div>
              </CivicCard>
            ))}
         </div>
      </section>
    </div>
  );
}
