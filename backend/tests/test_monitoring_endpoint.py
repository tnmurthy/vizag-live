"""
GET /api/v2/civic/monitoring/status feeds the /noc page. The page called it
for months but the route did not exist.
"""
from unittest.mock import MagicMock

from fastapi.testclient import TestClient

from core.db import get_supabase_client
from main import app

ROWS = [
    {"agent_name": "News", "status": "healthy", "last_run": "2026-10-04T18:00:00+00:00",
     "avg_latency_ms": 2400, "last_error": None},
    {"agent_name": "Mandi", "status": "failing", "last_run": "2026-10-04T18:00:02+00:00",
     "avg_latency_ms": None, "last_error": "HTTP 403"},
]


def test_status_lists_each_agent_with_its_last_outcome():
    sb = MagicMock()
    sb.table.return_value.select.return_value.order.return_value.execute.return_value.data = ROWS
    app.dependency_overrides[get_supabase_client] = lambda: sb
    try:
        with TestClient(app) as client:
            r = client.get("/api/v2/civic/monitoring/status")
    finally:
        app.dependency_overrides.clear()
    assert r.status_code == 200
    assert r.json() == ROWS
    sb.table.assert_called_with("agent_monitoring")
    selected = sb.table.return_value.select.call_args[0][0]
    assert "accuracy_score" not in selected
