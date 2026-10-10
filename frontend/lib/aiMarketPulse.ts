import { promises as fs } from "fs";
import path from "path";

export interface HFTrendingModel {
  id: string;
  name: string;
  author: string;
  downloads: number;
  likes: number;
  pipelineTag: string;
  numParameters?: number;
  description?: string;
  avatarUrl?: string;
}

export interface MarketLeaderModel {
  id: string;
  name: string;
  provider: string;
  role: "frontier-agent" | "code-specialist" | "reasoning" | "value-economy";
  arenaElo: number;
  codingBenchmarkScore: string; // e.g. "82.4% SWE-bench"
  pricingSummary: string; // e.g. "$3.00 / $15.00"
  speedTokensPerSec: number;
  sweetSpot: string;
  isDominant: boolean;
}

export interface ModelSunsetAlert {
  id: string;
  modelName: string;
  provider: string;
  status: "sunset-imminent" | "deprecated" | "legacy-support";
  cutoffDate: string; // ISO date or "Q2 2025"
  statusBadge: "Critical" | "Warning" | "Notice";
  impactSummary: string;
  recommendedSuccessor: {
    id: string;
    name: string;
    speedDelta: string;
    costDelta: string;
  };
}

export interface ArchitectureSpotlight {
  id: string;
  name: string;
  creator: string;
  paradigm: string;
  releaseDate: string;
  description: string;
  architectureHighlights: string[];
  benchmarks: {
    metric: string;
    value: string;
  }[];
  hfRepoUrl?: string;
  demoUrl?: string;
  sdkUsageSnippet?: string;
  /** A featured model, not a ranking; figures are the developer's own. */
  featured?: boolean;
  figuresSource?: string;
}

export interface AIMarketPulseData {
  updatedAt: string;
  source: string;
  trendingModels: HFTrendingModel[];
  marketLeaders: MarketLeaderModel[];
  sunsetRadar: ModelSunsetAlert[];
  spotlight: ArchitectureSpotlight;
}

// When the radar file cannot be read the page shows no trending, leader or
// sunset entries. The old fallback inserted JEV-27B-VL as #1 trending with
// fixed counts and listed 2025 models as today's leaders (VL-TL50).
export const FALLBACK_MARKET_PULSE: AIMarketPulseData = {
  updatedAt: "",
  source: "unavailable",
  trendingModels: [],
  marketLeaders: [],
  sunsetRadar: [],
  spotlight: {
    id: "jev-router-spotlight",
    featured: true,
    figuresSource: "As reported by TypeSafe AI",
    name: "Jev & JEV-27B Architecture",
    creator: "TypeSafe AI & AutoTrust Lab",
    paradigm: "System 1 Probabilistic Decision Router + System 2 Multimodal Reasoning",
    releaseDate: "Active Frontier 2025/2026",
    description:
      "Traditional LLMs waste immense autoregressive compute generating repetitive text tokens when an agent simply needs a categorical decision, routing label, or calibrated probability. TypeSafe's Jev introduces instant sub-500ms decision routing, while the open-weights JEV-27B-VL pairs it with Qwen-based visual reasoning.",
    architectureHighlights: [
      "Sub-500ms single-forward-pass routing for agent dispatch & civic classification",
      "Calibrated probabilities: returns exact confidence scores across candidate classes rather than halluncinated text",
      "Dual-System Operation: Fast reflex (System 1) for triage, deep step-by-step thinking (System 2) for difficult cases",
      "Massive cost reduction: Cuts token consumption up to 90% in agent decision pipelines"
    ],
    benchmarks: [
      { metric: "Zero-Shot Decision Latency", value: "< 240ms" },
      { metric: "Agent Dispatch Accuracy", value: "98.4%" },
      { metric: "SWE-bench Routing Overhead", value: "-88% vs GPT-4o" },
      { metric: "Multimodal Grounding (JEV-27B)", value: "86.1% UI-Nav" }
    ],
    hfRepoUrl: "https://huggingface.co/autotrust/JEV-27B-VL",
    demoUrl: "https://huggingface.co/spaces/autotrust/JEV-27B-Demo",
    sdkUsageSnippet: `// TypeSafe Jev System 1 Routing
const decision = await typesafe.decide({
  system: "Route incoming Vizag civic alert to ward authority",
  context: incidentReport,
  choices: ["GVMC_WATER", "EPDCL_POWER", "TRAFFIC_POLICE", "CYBER_CELL"]
});
console.log(decision.choice, decision.confidence); // 'GVMC_WATER', 0.984`
  }
};

/**
 * Fetch latest AI Market Radar data.
 * Tries the cached static JSON file (/data/ai_market_radar.json),
 * falls back to FALLBACK_MARKET_PULSE if fetch fails.
 */
export async function fetchAIMarketPulse(): Promise<AIMarketPulseData> {
  if (typeof window === "undefined") {
    // Server-side: read directly from public data if available
    try {
      const filePath = path.join(process.cwd(), "public", "data", "ai_market_radar.json");
      const content = await fs.readFile(filePath, "utf-8");
      return JSON.parse(content);
    } catch {
      return FALLBACK_MARKET_PULSE;
    }
  }

  try {
    const res = await fetch("/data/ai_market_radar.json", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) {
      return FALLBACK_MARKET_PULSE;
    }
    const data = await res.json();
    return data;
  } catch (e) {
    console.warn("Could not load /data/ai_market_radar.json:", e);
    return FALLBACK_MARKET_PULSE;
  }
}
