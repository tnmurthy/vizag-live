"""
sync_llm_pricing.py: Automated LLM Model Pricing & Cost Benchmark snapshot generator.

Fetches the latest model pricing from OpenRouter API (https://openrouter.ai/api/v1/models)
and updates frontend/public/data/llm_pricing.json.
Used standalone and also called during CI/CD or the periodic Tech Pulse GitHub Action.
"""
import json
import logging
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone

logger = logging.getLogger(__name__)

_SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
_BACKEND_DIR = os.path.dirname(_SCRIPTS_DIR)
_REPO_ROOT = os.path.dirname(_BACKEND_DIR)

DEFAULT_OUT = os.path.join(_REPO_ROOT, "frontend", "public", "data", "llm_pricing.json")
OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models"

# Target top models to track across major labs
TARGET_MODELS = {
    # Google
    "google/gemini-2.0-flash-lite-001": {
        "name": "Gemini 2.0 Flash-Lite",
        "provider": "Google",
        "category": "economy",
        "latencyTier": "Ultra-Fast",
        "badge": "Lowest Cost",
        "isPopular": True,
        "defaultInput": 0.075,
        "defaultOutput": 0.30,
        "defaultContext": 1048576,
        "description": "Ultra-low latency, high-efficiency model built for high-frequency civic & agent workloads."
    },
    "google/gemini-2.0-flash-001": {
        "name": "Gemini 2.0 Flash",
        "provider": "Google",
        "category": "balanced",
        "latencyTier": "Fast",
        "badge": "Popular",
        "isPopular": True,
        "defaultInput": 0.10,
        "defaultOutput": 0.40,
        "defaultContext": 1048576,
        "description": "Google workhorse model with native multimodal capabilities and 1M token context."
    },
    "google/gemini-pro-1.5": {
        "name": "Gemini 1.5 Pro",
        "provider": "Google",
        "category": "balanced",
        "latencyTier": "Standard",
        "defaultInput": 1.25,
        "defaultOutput": 5.00,
        "defaultContext": 2097152,
        "description": "Deep multimodal understanding with industry-leading 2M token context window."
    },
    # Anthropic
    "anthropic/claude-3.5-haiku": {
        "name": "Claude 3.5 Haiku",
        "provider": "Anthropic",
        "category": "economy",
        "latencyTier": "Ultra-Fast",
        "defaultInput": 0.80,
        "defaultOutput": 4.00,
        "defaultContext": 200000,
        "description": "Anthropic fast compact model with blazing speed and strong coding/tool performance."
    },
    "anthropic/claude-3.5-sonnet": {
        "name": "Claude 3.5 Sonnet",
        "provider": "Anthropic",
        "category": "balanced",
        "latencyTier": "Fast",
        "badge": "Top Coder",
        "isPopular": True,
        "defaultInput": 3.00,
        "defaultOutput": 15.00,
        "defaultContext": 200000,
        "description": "Frontier benchmark model for coding, nuanced reasoning, and architectural tasks."
    },
    "anthropic/claude-3-opus": {
        "name": "Claude 3 Opus",
        "provider": "Anthropic",
        "category": "reasoning",
        "latencyTier": "Standard",
        "defaultInput": 15.00,
        "defaultOutput": 75.00,
        "defaultContext": 200000,
        "description": "Heavyweight reasoning model designed for open-ended complex synthesis."
    },
    # OpenAI
    "openai/gpt-4o-mini": {
        "name": "GPT-4o mini",
        "provider": "OpenAI",
        "category": "economy",
        "latencyTier": "Ultra-Fast",
        "badge": "Popular",
        "isPopular": True,
        "defaultInput": 0.15,
        "defaultOutput": 0.60,
        "defaultContext": 128000,
        "description": "Cost-efficient omni small model for high-volume conversational & extraction tasks."
    },
    "openai/gpt-4o": {
        "name": "GPT-4o",
        "provider": "OpenAI",
        "category": "balanced",
        "latencyTier": "Fast",
        "isPopular": True,
        "defaultInput": 2.50,
        "defaultOutput": 10.00,
        "defaultContext": 128000,
        "description": "OpenAI flagship versatile multimodal model with strong real-world benchmarks."
    },
    "openai/o3-mini": {
        "name": "o3-mini",
        "provider": "OpenAI",
        "category": "reasoning",
        "latencyTier": "Deep Reasoning",
        "badge": "Reasoning",
        "isPopular": True,
        "defaultInput": 1.10,
        "defaultOutput": 4.40,
        "defaultContext": 200000,
        "description": "Cost-effective STEM and logic reasoning model with thinking capabilities."
    },
    # DeepSeek
    "deepseek/deepseek-chat": {
        "name": "DeepSeek V3",
        "provider": "DeepSeek",
        "category": "economy",
        "latencyTier": "Fast",
        "badge": "Extreme Value",
        "isPopular": True,
        "defaultInput": 0.14,
        "defaultOutput": 0.28,
        "defaultContext": 163840,
        "description": "671B MoE model delivering frontier intelligence at fraction-of-a-cent prices."
    },
    "deepseek/deepseek-r1": {
        "name": "DeepSeek R1",
        "provider": "DeepSeek",
        "category": "reasoning",
        "latencyTier": "Deep Reasoning",
        "badge": "Open Reasoning",
        "isPopular": True,
        "defaultInput": 0.70,
        "defaultOutput": 2.50,
        "defaultContext": 64000,
        "description": "Open-weights reinforcement learning reasoning model rivaling top proprietary labs."
    },
    # Mistral
    "mistralai/mistral-large": {
        "name": "Mistral Large",
        "provider": "Mistral",
        "category": "balanced",
        "latencyTier": "Fast",
        "defaultInput": 2.00,
        "defaultOutput": 6.00,
        "defaultContext": 128000,
        "description": "European frontier weights model with high multilingual and reasoning proficiency."
    },
}


def fetch_openrouter_models() -> dict:
    """Fetch live catalog from OpenRouter with headers and timeout."""
    req = urllib.request.Request(
        OPENROUTER_MODELS_URL,
        headers={"User-Agent": "VizagLiveTechPulse/1.0", "Accept": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode("utf-8"))


def build_pricing_snapshot(live_data: dict | None = None) -> dict:
    live_map = {}
    if live_data and "data" in live_data:
        for m in live_data["data"]:
            if "id" in m:
                live_map[m["id"]] = m

    models_list = []
    for model_id, meta in TARGET_MODELS.items():
        live_m = live_map.get(model_id, {})
        pricing = live_m.get("pricing", {})

        prompt_str = pricing.get("prompt")
        completion_str = pricing.get("completion")

        try:
            prompt_val = float(prompt_str) if prompt_str is not None else -1
            input_price = round(prompt_val * 1_000_000, 4) if prompt_val > 0 else meta["defaultInput"]
        except (ValueError, TypeError):
            input_price = meta["defaultInput"]

        try:
            comp_val = float(completion_str) if completion_str is not None else -1
            output_price = round(comp_val * 1_000_000, 4) if comp_val > 0 else meta["defaultOutput"]
        except (ValueError, TypeError):
            output_price = meta["defaultOutput"]

        context_window = live_m.get("context_length") or meta["defaultContext"]

        item = {
            "id": model_id,
            "name": meta["name"],
            "provider": meta["provider"],
            "category": meta["category"],
            "inputPricePerM": input_price,
            "outputPricePerM": output_price,
            "contextWindow": context_window,
            "description": meta.get("description", ""),
            "latencyTier": meta.get("latencyTier", "Standard"),
        }
        if meta.get("badge"):
            item["badge"] = meta["badge"]
        if meta.get("isPopular"):
            item["isPopular"] = True

        models_list.append(item)

    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {
        "updatedAt": now_iso,
        "source": "openrouter-live" if live_map else "snapshot-verified",
        "models": models_list,
    }


def sync_pricing(out_path: str = DEFAULT_OUT) -> bool:
    """Fetch and write pricing JSON if changed (ignoring timestamp)."""
    try:
        live_data = fetch_openrouter_models()
        logger.info("Successfully fetched %d models from OpenRouter", len(live_data.get("data", [])))
    except Exception as exc:
        logger.warning("Could not fetch live OpenRouter models (%s); using verified baseline.", exc)
        live_data = None

    snapshot = build_pricing_snapshot(live_data)

    existing = None
    if os.path.exists(out_path):
        try:
            with open(out_path, "r", encoding="utf-8") as f:
                existing = json.load(f)
        except Exception:
            existing = None

    # Compare models list without timestamp to prevent unnecessary commits
    if existing and existing.get("models") == snapshot.get("models"):
        logger.info("Pricing data unchanged. Skipping write.")
        return False

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(snapshot, f, ensure_ascii=False, indent=2)
        f.write("\n")

    logger.info("Updated pricing snapshot written to %s", out_path)
    return True


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    out = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_OUT
    sync_pricing(out)
