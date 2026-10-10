import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FALLBACK_MARKET_PULSE } from "../../lib/aiMarketPulse";

// VL-TL50: the radar asked Hugging Face for 25 items (the API allows 20), so
// every sync failed and the page showed a hard-coded "baseline": JEV-27B-VL as
// #1 trending with fixed counts and 2025 models as today's market leaders.

const radar = JSON.parse(
  readFileSync(join(__dirname, "..", "..", "public", "data", "ai_market_radar.json"), "utf8"),
);

describe("AI Market Radar", () => {
  it("the fallback lists no trending, leader or sunset entries", () => {
    expect(FALLBACK_MARKET_PULSE.trendingModels).toEqual([]);
    expect(FALLBACK_MARKET_PULSE.marketLeaders).toEqual([]);
    expect(FALLBACK_MARKET_PULSE.sunsetRadar).toEqual([]);
    expect(FALLBACK_MARKET_PULSE.updatedAt).toBe("");
  });

  it("the spotlight is labelled as featured with the developer's figures", () => {
    const spotlight = FALLBACK_MARKET_PULSE.spotlight;
    expect(spotlight.id).toBe("jev-router-spotlight");
    expect(spotlight.featured).toBe(true);
    expect(spotlight.figuresSource).toMatch(/TypeSafe/);
  });

  it("the published file is live trending data with no inserted or adult models", () => {
    expect(radar.source).toBe("hf-trending-live");
    expect(radar.trendingModels.length).toBeGreaterThan(0);
    for (const m of radar.trendingModels) {
      expect(m.id).not.toMatch(/uncensored|nsfw|abliterat/i);
      expect(m.description).toMatch(/^Trending .+ model by .+ with [\d,]+ downloads$/);
    }
    expect(radar.marketLeaders).toEqual([]);
    expect(radar.sunsetRadar).toEqual([]);
  });
});
