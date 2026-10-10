"""sync_ai_pulse_news: the AI market radar (VL-TL50).

It asked Hugging Face for 25 trending items when the API allows 20, so every
run failed and published a hard-coded "baseline" stamped with the current
time: JEV-27B-VL inserted as #1 trending with fixed counts, and 2025 models
as today's "market leaders".
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "scripts"))
import sync_ai_pulse_news as radar  # noqa: E402


def _item(model_id, downloads=100, likes=5, tag="text-generation"):
    return {"repoType": "model", "repoData": {"id": model_id, "downloads": downloads, "likes": likes, "pipeline_tag": tag}}


LIVE = {"recentlyTrending": [
    _item("google/embeddinggemma-2", 29185, 1349, "feature-extraction"),
    _item("someone/Qwen-Image-Uncensored-GGUF", 2013268, 3770, "text-to-image"),
    {"repoType": "dataset", "repoData": {"id": "x/y"}},
    _item("Lightricks/LTX-2.5", 1687531, 7070, "image-to-video"),
]}


def test_request_stays_within_the_api_limit():
    assert "limit=20" in radar.HF_TRENDING_URL


def test_trending_is_live_only_and_filtered():
    ids = [m["id"] for m in radar.extract_trending_models(LIVE)]
    assert ids == ["google/embeddinggemma-2", "Lightricks/LTX-2.5"]


def test_descriptions_are_factual():
    ltx = radar.extract_trending_models(LIVE)[1]
    assert ltx["description"] == "Trending image-to-video model by Lightricks with 1,687,531 downloads"


def test_no_model_is_inserted_into_trending():
    snap = radar.build_market_radar_snapshot(LIVE)
    assert all("jev" not in m["id"].lower() for m in snap["trendingModels"])
    assert snap["marketLeaders"] == [] and snap["sunsetRadar"] == []
    assert snap["spotlight"]["featured"] is True


def test_nothing_usable_means_no_snapshot():
    assert radar.build_market_radar_snapshot(None) is None
    assert radar.build_market_radar_snapshot({"recentlyTrending": []}) is None


def test_failed_fetch_keeps_the_previous_file(tmp_path, monkeypatch):
    out = tmp_path / "ai_market_radar.json"
    out.write_text('{"previous": true}', encoding="utf-8")

    def boom():
        raise RuntimeError("HTTP 400")

    monkeypatch.setattr(radar, "fetch_hf_trending", boom)
    assert radar.sync_market_radar(str(out)) is False
    assert out.read_text(encoding="utf-8") == '{"previous": true}'
