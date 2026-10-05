"""
Rainfall comes from the AP Directorate of Economics and Statistics weather
network (desweather.ap.gov.in, ~2,190 automatic stations). The old source,
rains.apsdma.ap.gov.in, no longer resolves (VZ-19).

The page's table never closes its rows, so cells are read in sequence. The
fixture below keeps that shape.
"""
import datetime
from unittest.mock import MagicMock, patch

from agents import rainfall_scraper as rs

PAGE = """
<table><thead><tr><td>&nbsp;</td><td><span class="head2">Summary of Automatic Weather
Stations Data from 03/10/2026 08:30 AM to 04/10/2026 08:30 AM </span></td></tr></thead></table>
<table id="table" class='x'>
<tr><td>SNo</td><td>ID</td><td>District</td><td>Mandal</td><td>Location</td><td>Cum_Rainfall(mm)</td>
<tr><td></td><td>12472</td><td>Vizianagaram</td><td>Regidi</td><td>Regidi_ARG</td><td>67.12</td>
<tr><td></td><td>12166</td><td>Visakhapatnam</td><td>Maharanipeta</td><td>RK Beach</td><td>70.5</td>
<tr><td></td><td>12205</td><td>Visakhapatnam</td><td>Gajuwaka</td><td>Mindi_Pump House_ARG</td><td>12.25</td>
<tr><td></td><td>11999</td><td>Visakhapatnam</td><td>Visakhapatnam (Rural)</td><td>Paradesipalem</td><td>120.0</td>
</table>
"""

IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))


def test_parses_period_from_the_page_caption():
    period, _ = rs.parse_rainfall24(PAGE, "Visakhapatnam")
    assert period == (
        datetime.datetime(2026, 10, 3, 8, 30, tzinfo=IST),
        datetime.datetime(2026, 10, 4, 8, 30, tzinfo=IST),
    )


def test_keeps_only_the_districts_stations():
    _, readings = rs.parse_rainfall24(PAGE, "Visakhapatnam")
    assert [(r["station_id"], r["mandal"], r["location"], r["mm"]) for r in readings] == [
        ("12166", "Maharanipeta", "RK Beach", 70.5),
        ("12205", "Gajuwaka", "Mindi_Pump House_ARG", 12.25),
        ("11999", "Visakhapatnam (Rural)", "Paradesipalem", 120.0),
    ]


def test_page_without_a_period_yields_nothing():
    assert rs.parse_rainfall24("<html>maintenance</html>", "Visakhapatnam") == (None, [])


def test_imd_24_hour_categories():
    assert rs.imd_category(12.0) is None
    assert rs.imd_category(64.5) == "heavy"
    assert rs.imd_category(115.6) == "very heavy"
    assert rs.imd_category(204.5) == "extremely heavy"


def _scraper(existing_alerts=()):
    sb = MagicMock()
    sb.upserts, sb.inserts = [], []

    def table(name):
        t = MagicMock()
        t.upsert.side_effect = lambda rows, **kw: sb.upserts.append((name, rows, kw)) or MagicMock()
        t.insert.side_effect = lambda row: sb.inserts.append((name, row)) or MagicMock()
        t.select.return_value.eq.return_value.execute.return_value.data = list(existing_alerts)
        t.select.return_value.eq.return_value.eq.return_value.execute.return_value.data = []
        return t

    sb.table.side_effect = table
    with patch.object(rs, "create_client", return_value=sb):
        scraper = rs.RainfallScraper()
    return scraper, sb


def _page(html):
    resp = MagicMock()
    resp.text, resp.status_code = html, 200
    resp.raise_for_status = MagicMock()
    return resp


def test_stores_every_station_reading_idempotently():
    scraper, sb = _scraper()
    with patch.object(rs.requests, "get", return_value=_page(PAGE)):
        assert scraper.scrape_current_rainfall("Visakhapatnam") == 3
    (name, rows, kw), = sb.upserts
    assert name == "rainfall_data"
    assert kw == {"on_conflict": "station_id,period_end"}
    assert rows[0]["station_id"] == "12166" and rows[0]["mm_recorded"] == 70.5
    assert rows[0]["period_end"] == "2026-10-04T03:00:00+00:00"
    assert [r["flood_alert"] for r in rows] == [True, False, True]


def test_alerts_only_for_imd_heavy_rain_with_station_and_period():
    scraper, sb = _scraper()
    with patch.object(rs.requests, "get", return_value=_page(PAGE)):
        scraper.scrape_current_rainfall("Visakhapatnam")
    alerts = [row for name, row in sb.inserts if name == "alerts"]
    assert len(alerts) == 2  # 70.5 mm heavy, 120 mm very heavy; 12.25 mm none
    assert "RK Beach" in alerts[0]["message"] and "70.5 mm" in alerts[0]["message"]
    assert "03 Oct 08:30" in alerts[0]["message"] and "04 Oct 08:30" in alerts[0]["message"]
    assert alerts[1]["severity"] == "critical"


def test_same_period_is_not_alerted_twice():
    scraper, sb = _scraper(existing_alerts=[{"id": "already"}])
    with patch.object(rs.requests, "get", return_value=_page(PAGE)):
        scraper.scrape_current_rainfall("Visakhapatnam")
    assert [row for name, row in sb.inserts if name == "alerts"] == []


def test_unreachable_source_writes_nothing():
    scraper, sb = _scraper()
    with patch.object(rs.requests, "get", side_effect=rs.requests.RequestException("down")):
        assert scraper.scrape_current_rainfall("Visakhapatnam") == 0
    assert sb.upserts == [] and sb.inserts == []
