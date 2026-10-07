import { describe, it, expect } from "vitest";
import { FALLBACK_MODELS, type LLMModelPricing } from "../../lib/llmPricing";

describe("LLM Pricing Definitions", () => {
  it("contains all required models across providers", () => {
    const requiredProviders = ["Google", "Anthropic", "OpenAI", "DeepSeek", "Mistral"];
    const foundProviders = new Set(FALLBACK_MODELS.map((m) => m.provider));

    for (const provider of requiredProviders) {
      expect(foundProviders.has(provider), `Missing provider: ${provider}`).toBe(true);
    }
  });

  it("includes all requested specific frontier models", () => {
    const modelIds = FALLBACK_MODELS.map((m) => m.id);

    // Google
    expect(modelIds).toContain("google/gemini-2.0-flash-lite-001");
    expect(modelIds).toContain("google/gemini-2.0-flash-001");
    expect(modelIds).toContain("google/gemini-pro-1.5");

    // Anthropic
    expect(modelIds).toContain("anthropic/claude-3.5-haiku");
    expect(modelIds).toContain("anthropic/claude-3.5-sonnet");
    expect(modelIds).toContain("anthropic/claude-3-opus");

    // OpenAI
    expect(modelIds).toContain("openai/gpt-4o-mini");
    expect(modelIds).toContain("openai/gpt-4o");
    expect(modelIds).toContain("openai/o3-mini");

    // DeepSeek
    expect(modelIds).toContain("deepseek/deepseek-chat");
    expect(modelIds).toContain("deepseek/deepseek-r1");

    // Mistral
    expect(modelIds).toContain("mistralai/mistral-large");
  });

  it("verifies prices are positive numbers and contexts are valid", () => {
    for (const model of FALLBACK_MODELS) {
      expect(model.inputPricePerM).toBeGreaterThan(0);
      expect(model.outputPricePerM).toBeGreaterThan(0);
      expect(model.contextWindow).toBeGreaterThanOrEqual(16000);
      expect(model.name.length).toBeGreaterThan(2);
      expect(["economy", "balanced", "reasoning"]).toContain(model.category);
    }
  });
});
