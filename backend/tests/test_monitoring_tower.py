"""
main_ingestion.py logs every agent run through MonitoringTower.log_agent_run.
That method did not exist, so the first logged run raised AttributeError, the
error handler raised again, and every ingestion cycle died after one agent.
The tower also wrote fixed "healthy" / accuracy 98 values; it must record
what actually happened.
"""
from unittest.mock import MagicMock, patch

from agents import monitoring_tower


def _tower():
    sb = MagicMock()
    with patch.object(monitoring_tower, "create_client", return_value=sb):
        tower = monitoring_tower.MonitoringTower()
    return tower, sb


def _upserted(sb):
    return sb.table.return_value.upsert.call_args[0][0]


def test_success_is_recorded_as_healthy_with_its_duration():
    tower, sb = _tower()
    tower.log_agent_run("News", "success", 2.4)
    row = _upserted(sb)
    assert row["agent_name"] == "News"
    assert row["status"] == "healthy"
    assert row["avg_latency_ms"] == 2400
    assert row["last_error"] is None


def test_failure_is_recorded_as_failing_with_the_error():
    tower, sb = _tower()
    tower.log_agent_run("Mandi", "failure", 0, "HTTP 403")
    row = _upserted(sb)
    assert row["status"] == "failing"
    assert row["last_error"] == "HTTP 403"


def test_no_invented_accuracy_score():
    tower, sb = _tower()
    tower.log_agent_run("News", "success", 1.0)
    assert "accuracy_score" not in _upserted(sb)


def test_a_logging_failure_does_not_stop_the_cycle():
    tower, sb = _tower()
    sb.table.return_value.upsert.return_value.execute.side_effect = RuntimeError("db down")
    tower.log_agent_run("News", "success", 1.0)  # must not raise


def test_one_failing_agent_does_not_stop_the_others():
    import main_ingestion
    calls = []
    with patch.object(main_ingestion, "MonitoringTower") as tower_cls:
        ingestion = main_ingestion.MainIngestion()
        ingestion._execute_agent("Broken", lambda: (_ for _ in ()).throw(ValueError("boom")))
        ingestion._execute_agent("Fine", lambda: calls.append("ran"))
    logged = [c.args[:2] for c in tower_cls.return_value.log_agent_run.call_args_list]
    assert logged == [("Broken", "failure"), ("Fine", "success")]
    assert calls == ["ran"]


# ── "Ran without crashing" is not "healthy" ───────────────────────────────────
# Scrapers swallow source errors and store nothing, so the first real run
# showed every agent "healthy" while their sources returned 404.

def test_run_that_stored_nothing_is_no_data_not_healthy():
    tower, sb = _tower()
    tower.log_agent_run("Power", "success", 1.2, items=0)
    row = _upserted(sb)
    assert row["status"] == "no_data"
    assert row["last_items"] == 0


def test_run_that_stored_rows_is_healthy_with_its_count():
    tower, sb = _tower()
    tower.log_agent_run("News", "success", 1.2, items=14)
    row = _upserted(sb)
    assert row["status"] == "healthy"
    assert row["last_items"] == 14


def test_runner_passes_each_agents_count_to_the_monitor():
    import main_ingestion
    with patch.object(main_ingestion, "MonitoringTower") as tower_cls:
        ingestion = main_ingestion.MainIngestion()
        ingestion._execute_agent("Empty", lambda: 0)
        ingestion._execute_agent("List", lambda: [1, 2, 3])
    counts = [c.kwargs.get("items") for c in tower_cls.return_value.log_agent_run.call_args_list]
    assert counts == [0, 3]


def test_every_ingestion_agent_reports_a_count():
    """Each entry point main_ingestion runs must return how much it stored."""
    import inspect
    from agents import (gvmc_scraper, mandi_scraper, news_agent, power_scraper,
                        rainfall_scraper, rates_scraper, schools_scraper, tender_scraper)
    entry_points = [
        gvmc_scraper.GVMCScraper.scrape_reservoir_levels,
        gvmc_scraper.GVMCScraper.scrape_supply_timings,
        power_scraper.PowerScraper.scrape_active_outages,
        mandi_scraper.MandiScraper.scrape_daily_prices,
        rates_scraper.RatesScraper.scrape_and_update_rates,
        news_agent.NewsAgent.discover_news,
        tender_scraper.TenderScraper.scrape_active_tenders,
        rainfall_scraper.RainfallScraper.scrape_current_rainfall,
        schools_scraper.SchoolsScraper.scrape_schools,
    ]
    for fn in entry_points:
        source = inspect.getsource(fn)
        assert "-> None" not in source.splitlines()[0], fn.__qualname__
        bare_returns = [l for l in source.splitlines() if l.strip() == "return"]
        assert bare_returns == [], fn.__qualname__
