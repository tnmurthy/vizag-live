/**
 * LLM Model Pricing Benchmark & Calculator Types and Utilities
 * Live synchronization with OpenRouter API (https://openrouter.ai/api/v1/models)
 * with robust local cache fallback (/data/llm_pricing.json) and client-side revalidation.
 */

export type ModelCategory = 'all' | 'economy' | 'balanced' | 'reasoning';

export interface LLMModelPricing {
  id: string;
  name: string;
  provider: 'Google' | 'Anthropic' | 'OpenAI' | 'DeepSeek' | 'Mistral' | 'Meta' | string;
  category: 'economy' | 'balanced' | 'reasoning';
  inputPricePerM: number;    // USD per 1M input tokens
  outputPricePerM: number;   // USD per 1M output tokens
  contextWindow: number;     // Context window in tokens (e.g. 1000000)
  description?: string;
  latencyTier?: 'Ultra-Fast' | 'Fast' | 'Standard' | 'Deep Reasoning';
  badge?: string;
  isPopular?: boolean;
}

export interface LLMPricingData {
  updatedAt: string;
  source: string;
  models: LLMModelPricing[];
}

export const FALLBACK_MODELS: LLMModelPricing[] = [
  // Google
  {
    id: 'google/gemini-2.0-flash-lite-001',
    name: 'Gemini 2.0 Flash-Lite',
    provider: 'Google',
    category: 'economy',
    inputPricePerM: 0.075,
    outputPricePerM: 0.30,
    contextWindow: 1048576,
    description: 'Ultra-low latency, high-efficiency model built for high-frequency civic & agent workloads.',
    latencyTier: 'Ultra-Fast',
    badge: 'Lowest Cost',
    isPopular: true,
  },
  {
    id: 'google/gemini-2.0-flash-001',
    name: 'Gemini 2.0 Flash',
    provider: 'Google',
    category: 'balanced',
    inputPricePerM: 0.10,
    outputPricePerM: 0.40,
    contextWindow: 1048576,
    description: 'Google workhorse model with native multimodal capabilities and 1M token context.',
    latencyTier: 'Fast',
    badge: 'Popular',
    isPopular: true,
  },
  {
    id: 'google/gemini-pro-1.5',
    name: 'Gemini 1.5 Pro',
    provider: 'Google',
    category: 'balanced',
    inputPricePerM: 1.25,
    outputPricePerM: 5.00,
    contextWindow: 2097152,
    description: 'Deep multimodal understanding with industry-leading 2M token context window.',
    latencyTier: 'Standard',
  },
  // Anthropic
  {
    id: 'anthropic/claude-3.5-haiku',
    name: 'Claude 3.5 Haiku',
    provider: 'Anthropic',
    category: 'economy',
    inputPricePerM: 0.80,
    outputPricePerM: 4.00,
    contextWindow: 200000,
    description: 'Anthropic fast compact model with blazing speed and strong coding/tool performance.',
    latencyTier: 'Ultra-Fast',
  },
  {
    id: 'anthropic/claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    category: 'balanced',
    inputPricePerM: 3.00,
    outputPricePerM: 15.00,
    contextWindow: 200000,
    description: 'Frontier benchmark model for coding, nuanced reasoning, and architectural tasks.',
    latencyTier: 'Fast',
    badge: 'Top Coder',
    isPopular: true,
  },
  {
    id: 'anthropic/claude-3-opus',
    name: 'Claude 3 Opus',
    provider: 'Anthropic',
    category: 'reasoning',
    inputPricePerM: 15.00,
    outputPricePerM: 75.00,
    contextWindow: 200000,
    description: 'Heavyweight reasoning model designed for open-ended complex synthesis.',
    latencyTier: 'Standard',
  },
  // OpenAI
  {
    id: 'openai/gpt-4o-mini',
    name: 'GPT-4o mini',
    provider: 'OpenAI',
    category: 'economy',
    inputPricePerM: 0.15,
    outputPricePerM: 0.60,
    contextWindow: 128000,
    description: 'Cost-efficient omni small model for high-volume conversational & extraction tasks.',
    latencyTier: 'Ultra-Fast',
    badge: 'Popular',
    isPopular: true,
  },
  {
    id: 'openai/gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    category: 'balanced',
    inputPricePerM: 2.50,
    outputPricePerM: 10.00,
    contextWindow: 128000,
    description: 'OpenAI flagship versatile multimodal model with strong real-world benchmarks.',
    latencyTier: 'Fast',
    isPopular: true,
  },
  {
    id: 'openai/o3-mini',
    name: 'o3-mini',
    provider: 'OpenAI',
    category: 'reasoning',
    inputPricePerM: 1.10,
    outputPricePerM: 4.40,
    contextWindow: 200000,
    description: 'Cost-effective STEM and logic reasoning model with thinking capabilities.',
    latencyTier: 'Deep Reasoning',
    badge: 'Reasoning',
    isPopular: true,
  },
  // DeepSeek
  {
    id: 'deepseek/deepseek-chat',
    name: 'DeepSeek V3',
    provider: 'DeepSeek',
    category: 'economy',
    inputPricePerM: 0.14,
    outputPricePerM: 0.28,
    contextWindow: 163840,
    description: '671B MoE model delivering frontier intelligence at fraction-of-a-cent prices.',
    latencyTier: 'Fast',
    badge: 'Extreme Value',
    isPopular: true,
  },
  {
    id: 'deepseek/deepseek-r1',
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    category: 'reasoning',
    inputPricePerM: 0.70,
    outputPricePerM: 2.50,
    contextWindow: 64000,
    description: 'Open-weights reinforcement learning reasoning model rivaling top proprietary labs.',
    latencyTier: 'Deep Reasoning',
    badge: 'Open Reasoning',
    isPopular: true,
  },
  // Mistral
  {
    id: 'mistralai/mistral-large',
    name: 'Mistral Large',
    provider: 'Mistral',
    category: 'balanced',
    inputPricePerM: 2.00,
    outputPricePerM: 6.00,
    contextWindow: 128000,
    description: 'European frontier weights model with high multilingual and reasoning proficiency.',
    latencyTier: 'Fast',
  },
];

const TARGET_MODEL_SPECS: Record<string, {
  name: string;
  provider: 'Google' | 'Anthropic' | 'OpenAI' | 'DeepSeek' | 'Mistral';
  category: 'economy' | 'balanced' | 'reasoning';
  latencyTier: 'Ultra-Fast' | 'Fast' | 'Standard' | 'Deep Reasoning';
  badge?: string;
  isPopular?: boolean;
}> = {
  'google/gemini-2.0-flash-lite-001': {
    name: 'Gemini 2.0 Flash-Lite',
    provider: 'Google',
    category: 'economy',
    latencyTier: 'Ultra-Fast',
    badge: 'Lowest Cost',
    isPopular: true,
  },
  'google/gemini-2.0-flash-001': {
    name: 'Gemini 2.0 Flash',
    provider: 'Google',
    category: 'balanced',
    latencyTier: 'Fast',
    badge: 'Popular',
    isPopular: true,
  },
  'google/gemini-pro-1.5': {
    name: 'Gemini 1.5 Pro',
    provider: 'Google',
    category: 'balanced',
    latencyTier: 'Standard',
  },
  'anthropic/claude-3.5-haiku': {
    name: 'Claude 3.5 Haiku',
    provider: 'Anthropic',
    category: 'economy',
    latencyTier: 'Ultra-Fast',
  },
  'anthropic/claude-3.5-sonnet': {
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    category: 'balanced',
    latencyTier: 'Fast',
    badge: 'Top Coder',
    isPopular: true,
  },
  'anthropic/claude-3-opus': {
    name: 'Claude 3 Opus',
    provider: 'Anthropic',
    category: 'reasoning',
    latencyTier: 'Standard',
  },
  'openai/gpt-4o-mini': {
    name: 'GPT-4o mini',
    provider: 'OpenAI',
    category: 'economy',
    latencyTier: 'Ultra-Fast',
    badge: 'Popular',
    isPopular: true,
  },
  'openai/gpt-4o': {
    name: 'GPT-4o',
    provider: 'OpenAI',
    category: 'balanced',
    latencyTier: 'Fast',
    isPopular: true,
  },
  'openai/o3-mini': {
    name: 'o3-mini',
    provider: 'OpenAI',
    category: 'reasoning',
    latencyTier: 'Deep Reasoning',
    badge: 'Reasoning',
    isPopular: true,
  },
  'deepseek/deepseek-chat': {
    name: 'DeepSeek V3',
    provider: 'DeepSeek',
    category: 'economy',
    latencyTier: 'Fast',
    badge: 'Extreme Value',
    isPopular: true,
  },
  'deepseek/deepseek-r1': {
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    category: 'reasoning',
    latencyTier: 'Deep Reasoning',
    badge: 'Open Reasoning',
    isPopular: true,
  },
  'mistralai/mistral-large': {
    name: 'Mistral Large',
    provider: 'Mistral',
    category: 'balanced',
    latencyTier: 'Fast',
  },
};

/**
 * Fetch live models from OpenRouter or local static snapshot fallback.
 */
export async function fetchLLMPricing(): Promise<LLMPricingData> {
  const staticFallback: LLMPricingData = {
    updatedAt: '2026-10-07T05:00:00Z',
    source: 'snapshot',
    models: FALLBACK_MODELS,
  };

  // Try static snapshot first if available in public data
  let baseData = staticFallback;
  try {
    const res = await fetch('/data/llm_pricing.json', { next: { revalidate: 3600 } });
    if (res.ok) {
      const json = await res.json();
      if (json && Array.isArray(json.models) && json.models.length > 0) {
        baseData = json;
      }
    }
  } catch {
    // Keep fallback
  }

  // Live client-side revalidation with OpenRouter (non-blocking, tolerant to CORS/Rate-limit)
  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeout = setTimeout(() => controller?.abort(), 3500);

    const orRes = await fetch('https://openrouter.ai/api/v1/models', {
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });
    clearTimeout(timeout);

    if (orRes.ok) {
      const orJson = await orRes.json();
      const openRouterList = Array.isArray(orJson?.data) ? orJson.data : [];

      if (openRouterList.length > 0) {
        const liveMap = new Map<string, any>();
        for (const item of openRouterList) {
          if (item?.id) liveMap.set(item.id, item);
        }

        const updatedModels: LLMModelPricing[] = baseData.models.map((m) => {
          const liveItem = liveMap.get(m.id);
          if (!liveItem?.pricing) return m;

          const promptCost = parseFloat(liveItem.pricing.prompt);
          const completionCost = parseFloat(liveItem.pricing.completion);

          const inputPerM = !isNaN(promptCost) && promptCost > 0 ? Number((promptCost * 1_000_000).toFixed(4)) : m.inputPricePerM;
          const outputPerM = !isNaN(completionCost) && completionCost > 0 ? Number((completionCost * 1_000_000).toFixed(4)) : m.outputPricePerM;
          const contextWindow = liveItem.context_length || m.contextWindow;

          return {
            ...m,
            inputPricePerM: inputPerM,
            outputPricePerM: outputPerM,
            contextWindow,
          };
        });

        return {
          updatedAt: new Date().toISOString(),
          source: 'openrouter-live',
          models: updatedModels,
        };
      }
    }
  } catch {
    // Network or CORS issue, gracefully return baseData
  }

  return baseData;
}
