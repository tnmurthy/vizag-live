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
