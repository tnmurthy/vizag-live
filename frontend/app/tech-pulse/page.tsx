import type { Metadata } from "next";
import { Cpu } from "lucide-react";
import TechPulseFeedView from "@/components/TechPulseFeed";
import LLMPricingTable from "@/components/LLMPricingTable";

export const metadata: Metadata = {
  title: "Tech & AI Pulse — Visakhapatnam | Vizag.live",
  description:
    "Sourced local news on AI scams and digital safety, government technology programmes, and live LLM model pricing & cost benchmarks.",
  alternates: { canonical: "https://www.vizag.live/tech-pulse" },
};

// Items come from backend/scripts/tech_pulse.py (shared with telangana.live);
// nothing on this page is generated.
export default function TechPulsePage() {
  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <header className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-vizag-green/10 flex items-center justify-center text-vizag-green shrink-0">
          <Cpu size={24} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-white">Tech &amp; AI Pulse</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Technology intelligence that matters to people in Vizag and across Andhra Pradesh: verified news feeds,
            cyber alerts, and live AI model pricing &amp; cost benchmarks.
          </p>
        </div>
      </header>

      {/* Local Tech News Feed */}
      <section aria-labelledby="local-tech-feed">
        <TechPulseFeedView />
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 max-w-3xl">
          Stories are found through Google News and sorted into sections automatically; headlines are the
          outlets&rsquo; own. Nothing older than two weeks is shown.
        </p>
      </section>

      {/* Automated LLM Model Pricing & Cost Benchmark Widget */}
      <section aria-labelledby="llm-cost-benchmark" className="pt-4 border-t border-slate-200 dark:border-white/10">
        <LLMPricingTable />
      </section>
    </div>
  );
}
