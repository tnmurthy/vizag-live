'use client';

import { useState, useEffect } from 'react';
import CivicCard from '@/components/ui/CivicCard';
import DataUnavailable from '@/components/ui/DataUnavailable';
import { getBackendUrl } from '@/lib/utils';

// One row per ingestion agent, written by backend/agents/monitoring_tower.py
// after every run. Only measured values: the page used to show a hard-coded
// "System Integrity 99.8%" and a fixed accuracy score of 98 for every agent.
interface AgentStatus {
  agent_name: string;
  status: 'healthy' | 'no_data' | 'failing' | string;
  last_run: string | null;
  avg_latency_ms: number | null;
  last_items: number | null;
  last_error: string | null;
}

function formatDuration(ms: number | null): string {
  if (ms === null || ms === undefined) return '—';
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
}

export default function NOCDashboard() {
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`${getBackendUrl()}/api/v2/civic/monitoring/status`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: unknown = await res.json();
        setAgents(Array.isArray(data) ? (data as AgentStatus[]) : []);
        setFailed(false);
      } catch (error: unknown) {
        console.error('Monitoring fetch error:', error);
        setFailed(true);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const healthy = agents.filter((a) => a.status === 'healthy').length;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header className="flex justify-between items-center bg-slate-900 text-white p-6 rounded-xl shadow-2xl">
        <div>
          <h1 className="text-2xl font-black tracking-tighter uppercase">Agent Sentry: NOC</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Last outcome of each data agent</p>
        </div>
        {agents.length > 0 && (
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-500 uppercase">Healthy agents</p>
            <p className={`font-black text-lg ${healthy === agents.length ? 'text-emerald-400' : 'text-amber-300'}`}>
              {healthy} of {agents.length}
            </p>
          </div>
        )}
      </header>

      {!isLoading && (failed || agents.length === 0) && (
        <DataUnavailable
          what="Agent status"
          hint={failed ? 'The monitoring service could not be reached.' : 'No agent has reported a run yet.'}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading
          ? [1, 2, 3].map((i) => <div key={i} className="h-40 animate-pulse bg-white rounded-xl border border-slate-100" />)
          : agents.map((agent) => (
              <CivicCard key={agent.agent_name} title={agent.agent_name} className="bg-white">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span
                      className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${
                        agent.status === 'healthy'
                          ? 'bg-emerald-50 text-emerald-600'
                          : agent.status === 'no_data'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {agent.status === 'no_data' ? 'no data' : agent.status}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Last run: {agent.last_run ? new Date(agent.last_run).toLocaleString() : '—'}
                    </span>
                  </div>

                  <div className="flex gap-8">
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase">Run time</p>
                      <p className="text-xs font-black text-slate-900">{formatDuration(agent.avg_latency_ms)}</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase">Rows stored</p>
                      <p className="text-xs font-black text-slate-900">{agent.last_items ?? '—'}</p>
                    </div>
                  </div>

                  {agent.last_error && (
                    <p className="text-[11px] text-red-600 break-words border-t border-slate-50 pt-3">
                      {agent.last_error}
                    </p>
                  )}
                </div>
              </CivicCard>
            ))}
      </div>
    </div>
  );
}
