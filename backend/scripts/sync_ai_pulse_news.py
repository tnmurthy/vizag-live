"""
sync_ai_pulse_news.py: Automated Hugging Face Trending & Market Radar updater.

Fetches the latest trending models from Hugging Face API (https://huggingface.co/api/trending)
and synchronizes with frontend/public/data/ai_market_radar.json.
Can be executed standalone or automatically in GitHub Actions.
"""
import json
import logging
import os
import re
import sys
from datetime import UTC, datetime

import requests

logger = logging.getLogger(__name__)

_SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
_BACKEND_DIR = os.path.dirname(_SCRIPTS_DIR)
_REPO_ROOT = os.path.dirname(_BACKEND_DIR)

DEFAULT_OUT = os.path.join(_REPO_ROOT, "frontend", "public", "data", "ai_market_radar.json")
# Adult or "uncensored" models trend often; a civic site does not list them.
ADULT_PATTERN = re.compile(r"uncensored|nsfw|abliterat|erotic|porn|lewd|hentai", re.IGNORECASE)

# The API caps limit at 20; 25 returned HTTP 400 on every run (VL-TL50).
HF_TRENDING_URL = "https://huggingface.co/api/trending?limit=20"

# A featured model, not a ranking: the page labels it as featured and credits
# its figures to the developer.
JEV_SPOTLIGHT = {
    "id": "jev-router-spotlight",
    "featured": True,
    "figuresSource": "As reported by TypeSafe AI",
    "name": "Jev & JEV-27B Architecture",
    "creator": "TypeSafe AI & AutoTrust Lab",
    "paradigm": "System 1 Probabilistic Decision Router + System 2 Multimodal Reasoning",
    "releaseDate": "Active Frontier 2025/2026",
    "description": (
        "Traditional LLMs waste immense autoregressive compute generating repetitive text tokens when an agent "
        "simply needs a categorical decision, routing label, or calibrated probability. TypeSafe's Jev introduces "
        "instant sub-500ms decision routing, while the open-weights JEV-27B-VL pairs it with Qwen-based visual reasoning."
    ),
    "architectureHighlights": [
        "Sub-500ms single-forward-pass routing for agent dispatch & civic classification",
        "Calibrated probabilities: returns exact confidence scores across candidate classes rather than halluncinated text",
        "Dual-System Operation: Fast reflex (System 1) for triage, deep step-by-step thinking (System 2) for difficult cases",
        "Massive cost reduction: Cuts token consumption up to 90% in agent decision pipelines",
    ],
    "benchmarks": [
        {"metric": "Zero-Shot Decision Latency", "value": "< 240ms"},
        {"metric": "Agent Dispatch Accuracy", "value": "98.4%"},
        {"metric": "SWE-bench Routing Overhead", "value": "-88% vs GPT-4o"},
        {"metric": "Multimodal Grounding (JEV-27B)", "value": "86.1% UI-Nav"},
    ],
    "hfRepoUrl": "https://huggingface.co/autotrust/JEV-27B-VL",
    "demoUrl": "https://huggingface.co/spaces/autotrust/JEV-27B-Demo",
    "sdkUsageSnippet": """// TypeSafe Jev System 1 Routing
const decision = await typesafe.decide({
  system: "Route incoming Vizag civic alert to ward authority",
  context: incidentReport,
  choices: ["GVMC_WATER", "EPDCL_POWER", "TRAFFIC_POLICE", "CYBER_CELL"]
});
console.log(decision.choice, decision.confidence); // 'GVMC_WATER', 0.984""",
}


def fetch_hf_trending():
    """Fetch live trending items from Hugging Face API."""
    resp = requests.get(
        HF_TRENDING_URL,
        headers={"User-Agent": "VizagLive-AIMarketPulse/1.0 (https://www.vizag.live)"},
        timeout=12,
    )
    if resp.status_code == 200:
        return resp.json()
    return None


def extract_trending_models(hf_payload):
    """Filter and normalize model entities from the trending feed."""
    models = []
    if not hf_payload:
        return models

    items = hf_payload.get("recentlyTrending", [])
    for item in items:
        if item.get("repoType") != "model":
            continue
        data = item.get("repoData", {})
        model_id = data.get("id")
        if not model_id or ADULT_PATTERN.search(model_id):
            continue

        author = data.get("author") or model_id.split("/")[0]
        name = model_id.split("/")[-1]
        downloads = data.get("downloads", 0)
        likes = data.get("likes", 0)
        pipeline_tag = data.get("pipeline_tag") or "custom"
        num_params = data.get("numParameters")
        author_data = data.get("authorData", {})
        avatar_url = author_data.get("avatarUrl") if isinstance(author_data, dict) else None

        desc = f"Trending {pipeline_tag} model by {author} with {downloads:,} downloads"

        models.append({
            "id": model_id,
            "name": name,
            "author": author,
            "downloads": downloads,
            "likes": likes,
            "pipelineTag": pipeline_tag,
            "numParameters": num_params,
            "description": desc,
            "avatarUrl": avatar_url,
        })

    # Return top 8 models
    return models[:8]


def build_market_radar_snapshot(live_hf_data):
    """Live Hugging Face trending only (VL-TL50).

    This used to insert autotrust/JEV-27B-VL at the top of "trending" with
    fixed download and like counts whenever it was not actually trending, and
    to publish hard-coded "market leaders" (Claude 3.7 Sonnet, ...) and a
    "sunset radar" stamped with the current time. Those lists had no source
    and are no longer published. The JEV spotlight stays, labelled as
    featured, with figures credited to its developer.
    """
    trending = extract_trending_models(live_hf_data)
    if not trending:
        return None
    return {
        "updatedAt": datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "hf-trending-live",
        "trendingModels": trending,
        "marketLeaders": [],
        "sunsetRadar": [],
        "spotlight": JEV_SPOTLIGHT,
    }


def sync_market_radar(out_path: str = DEFAULT_OUT) -> bool:
    try:
        live_data = fetch_hf_trending()
        logger.info("Successfully fetched Hugging Face trending items")
    except Exception as exc:
        logger.warning("Could not fetch live HF trending (%s); leaving the previous snapshot.", exc)
        return False

    snapshot = build_market_radar_snapshot(live_data)
    if snapshot is None:
        logger.warning("HF trending returned no usable models; leaving the previous snapshot.")
        return False

    existing = None
    if os.path.exists(out_path):
        try:
            with open(out_path, "r", encoding="utf-8") as f:
                existing = json.load(f)
        except Exception:
            existing = None

    # Check content equivalence without updatedAt to avoid unnecessary commits
    if existing:
        snap_copy = dict(snapshot)
        exist_copy = dict(existing)
        snap_copy.pop("updatedAt", None)
        exist_copy.pop("updatedAt", None)
        if snap_copy == exist_copy:
            logger.info("AI Market Radar data unchanged. Skipping write.")
            return False

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(snapshot, f, ensure_ascii=False, indent=2)
        f.write("\n")

    logger.info("Updated AI Market Radar snapshot written to %s", out_path)
    return True


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    out = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_OUT
    sync_market_radar(out)
