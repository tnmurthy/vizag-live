"""
Ingestion scrapers must store only what their source says
(docs/DATA_STANDARDS.md, rule 1). Each test feeds a scraper a page and checks
what reaches the database: no invented times, counts, ids or budgets.

No network and no Supabase: requests and the client are mocked.
"""
from unittest.mock import MagicMock, patch

import pytest

from agents import gvmc_scraper, power_scraper, tender_scraper


def _page(html):
    resp = MagicMock()
    resp.text = html
    resp.raise_for_status = MagicMock()
    return resp


def _table(*rows):
    body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
    return f"<html><table><tr><th>h</th></tr>{body}</table></html>"


def _db():
    """A Supabase stand-in that records every insert/upsert payload."""
    sb = MagicMock()
    sb.writes = []

    def table(name):
        t = MagicMock()

        def write(payload, **_):
            sb.writes.append((name, payload))
            return MagicMock()

        t.insert.side_effect = write
        t.upsert.side_effect = write
        t.select.return_value.eq.return_value.execute.return_value.data = [{"id": "area-1"}]
        t.select.return_value.eq.return_value.eq.return_value.eq.return_value.execute.return_value.data = []
        t.select.return_value.limit.return_value.execute.return_value.data = [{"id": "other-area"}]
        return t

    sb.table.side_effect = table
    return sb


# ── GVMC water schedules (VZ-17) ──────────────────────────────────────────────

def test_gvmc_writes_no_water_schedule_without_a_source():
    sb = _db()
    with patch.object(gvmc_scraper, "get_supabase_client", return_value=sb):
        gvmc_scraper.GVMCScraper().scrape_supply_timings("Ward 65 (Gajuwaka)")
    assert [w for w in sb.writes if w[0] == "water_schedules"] == []


def test_gvmc_reservoir_omits_unknown_capacity_instead_of_zero():
    sb = _db()
    html = _table(("Unlisted Lake", "12.5"))
    with patch.object(gvmc_scraper, "get_supabase_client", return_value=sb), \
         patch.object(gvmc_scraper.requests, "get", return_value=_page(html)):
        gvmc_scraper.GVMCScraper().scrape_reservoir_levels()
    kb = [p for name, p in sb.writes if name == "knowledge_base"]
    assert len(kb) == 1
    assert "12.5 ft" in kb[0]["content"]
    assert "0.0 ft" not in kb[0]["content"]


# ── APEPDCL power outages ─────────────────────────────────────────────────────

def test_active_outage_has_no_invented_restoration_or_customer_count():
    sb = _db()
    html = _table(("Gajuwaka", "Feeder tripped"))
    with patch.object(power_scraper, "create_client", return_value=sb), \
         patch.object(power_scraper.requests, "get", return_value=_page(html)):
        power_scraper.PowerScraper().scrape_active_outages("Visakhapatnam")
    rows = [p for name, p in sb.writes if name == "power_outages"]
    assert len(rows) == 1
    assert rows[0]["reason"] == "Feeder tripped"
    assert rows[0].get("expected_restoration") is None
    assert rows[0].get("affected_customers") is None


def test_planned_outage_without_a_parseable_time_is_not_stored():
    sb = _db()
    html = _table(("Gajuwaka", "Line maintenance", "soon"))
    with patch.object(power_scraper, "create_client", return_value=sb), \
         patch.object(power_scraper.requests, "get", return_value=_page(html)):
        power_scraper.PowerScraper().scrape_planned_maintenance("Visakhapatnam")
    assert [w for w in sb.writes if w[0] == "power_outages"] == []


# ── AP e-Procurement tenders ──────────────────────────────────────────────────

def test_tender_without_an_id_is_skipped():
    html = _table(("", "Road works", "GVMC", "x"))
    with patch.object(tender_scraper, "create_client", return_value=_db()), \
         patch.object(tender_scraper.requests, "get", return_value=_page(html)):
        assert tender_scraper.TenderScraper()._fetch_tenders("Visakhapatnam") == []


def test_tender_has_no_invented_budget_or_deadline():
    html = _table(("TND-42", "Road works", "GVMC", "x"))
    with patch.object(tender_scraper, "create_client", return_value=_db()), \
         patch.object(tender_scraper.requests, "get", return_value=_page(html)):
        (tender,) = tender_scraper.TenderScraper()._fetch_tenders("Visakhapatnam")
    assert tender["tender_id"] == "TND-42"
    assert tender["budget"] is None
    assert tender["deadline"] is None


@pytest.mark.parametrize("module", [gvmc_scraper, power_scraper, tender_scraper])
def test_no_scraper_fabricates_times_from_now(module):
    import inspect
    source = inspect.getsource(module)
    assert "timedelta(days=30)" not in source
    assert "replace(\n                        hour=8" not in source
    assert '"06:00:00"' not in source
