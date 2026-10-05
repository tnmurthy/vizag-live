"""
Unit tests for scripts/sachet_alerts.py — writes the official NDMA SACHET
alerts for Visakhapatnam to frontend/public/data/alerts.json.

No network: alerts are built directly.

Run with:  pytest tests/test_sachet_alerts.py
"""
import datetime
import json
import os
import sys

_here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(_here, "..")))
sys.path.insert(0, os.path.abspath(os.path.join(_here, "..", "scripts")))

import sachet_alerts as sa  # noqa: E402
from core.sachet import SachetAlert  # noqa: E402

IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
NOW = datetime.datetime(2026, 10, 5, 7, 30, tzinfo=IST)


def _alert(**overrides):
    args = dict(
        identifier="IN-1_1", sender="Andhra-Pradesh-SDMA",
        sent=datetime.datetime(2026, 10, 5, 7, 11, tzinfo=IST),
        event="Lightning", cap_severity="Severe", urgency="Expected",
        certainty="Possible",
        headline="Lightning is Likely to occur over vsp-gajuwaka mandal.",
        description=None, instruction="Please follow SDMA guidelines.",
        area="vsp-gajuwaka mandal", effective=None,
        expires=datetime.datetime(2026, 10, 5, 8, 10, tzinfo=IST),
        link="https://sachet.ndma.gov.in/cap_public_website/FetchXMLFile?identifier=1",
    )
    args.update(overrides)
    return SachetAlert(**args)


def test_area_matches_gvmc_mandals_and_not_neighbours():
    assert sa.VIZAG.matches(_alert())
    assert sa.VIZAG.matches(_alert(area="Bheemunipatnam, Pendurthi mandals",
                                   headline=None))
    assert not sa.VIZAG.matches(_alert(area="elr-kaikalur mandal", headline=None))


def test_record_fields():
    rec = sa.to_record(_alert())

    assert rec == {
        "id": "IN-1_1",
        "type": "weather",
        "severity": "high",
        "title": "Lightning is Likely to occur over vsp-gajuwaka mandal.",
        "event": "Lightning",
        "message": "Please follow SDMA guidelines.",
        "area": "vsp-gajuwaka mandal",
        "issuer": "Andhra-Pradesh-SDMA",
        "issuedAt": "2026-10-05T01:41:00Z",
        "expiresAt": "2026-10-05T02:40:00Z",
        "link": "https://sachet.ndma.gov.in/cap_public_website/FetchXMLFile?identifier=1",
    }


def test_merge_keeps_active_drops_expired_and_dedupes():
    old_active = sa.to_record(_alert(identifier="old"))
    old_expired = dict(sa.to_record(_alert(identifier="gone")),
                       expiresAt="2026-10-05T01:00:00Z")
    fresh = sa.to_record(_alert(identifier="old", headline="updated"))
    critical = sa.to_record(_alert(identifier="new", cap_severity="Extreme"))

    merged = sa.merge([old_active, old_expired], [fresh, critical], now=NOW)

    assert [r["id"] for r in merged] == ["new", "old"]  # critical first
    assert merged[1]["title"] == "updated"


def test_merge_tolerates_bad_existing_rows():
    assert sa.merge([{"id": "x"}, "junk", {"expiresAt": "soon"}], [], now=NOW) == []


def test_write_if_changed(tmp_path):
    path = tmp_path / "alerts.json"
    rows = [sa.to_record(_alert())]

    assert sa.write_if_changed(rows, str(path)) is True
    assert json.loads(path.read_text(encoding="utf-8")) == rows
    assert sa.write_if_changed(rows, str(path)) is False


def test_load_existing_handles_missing_and_corrupt(tmp_path):
    assert sa.load_existing(str(tmp_path / "absent.json")) == []
    bad = tmp_path / "bad.json"
    bad.write_text("{nope", encoding="utf-8")
    assert sa.load_existing(str(bad)) == []
