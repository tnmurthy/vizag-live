"""
Lightweight smoke tests for the FastAPI app.

These run in CI with dummy env vars — no real Supabase, Gemini, or data.gov.in
calls are made. The tests verify that:
  1. The app starts (routes are registered, middleware loads).
  2. The /health endpoint returns 200 {"status": "ok"}.
  3. The / root endpoint returns 200 {"status": "online"}.
"""

import pytest
from fastapi.testclient import TestClient

# Import after env vars are set by CI; pydantic-settings reads from environment.
from main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app, raise_server_exceptions=True) as c:
        yield c


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_root(client):
    r = client.get("/")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "online"


def test_schools_stats_missing_supabase_returns_gracefully(client):
    """
    With a dummy Supabase URL the DB call will fail.
    The endpoint should not crash the process — it should return a 4xx/5xx
    rather than an unhandled exception.
    """
    r = client.get("/api/v2/civic/schools/stats")
    assert r.status_code in (200, 500, 503), f"Unexpected status {r.status_code}"


def test_market_rates_returns_list_or_error(client):
    r = client.get("/api/v2/civic/pulse/rates/market")
    # With a dummy Supabase key the query fails; that's acceptable in CI.
    assert r.status_code in (200, 500, 503)
