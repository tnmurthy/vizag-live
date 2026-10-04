"""
When the database cannot be reached or is misconfigured, endpoints answer
503 with a short message instead of failing with an unhandled exception.

Runs with CI's placeholder Supabase settings, so the database is never
reachable here, which is exactly the condition being tested.
"""
from fastapi.testclient import TestClient

from main import app


def test_database_backed_endpoint_returns_503_when_unavailable():
    with TestClient(app, raise_server_exceptions=True) as client:
        r = client.get("/api/v2/civic/pulse/rates/market")
    assert r.status_code == 503
    assert r.json() == {"detail": "Data service unavailable. Please try again later."}


def test_endpoints_without_the_database_still_answer():
    with TestClient(app, raise_server_exceptions=True) as client:
        assert client.get("/health").status_code == 200
        assert client.get("/api/v2/civic/alerts/hyperlocal").json() == []
