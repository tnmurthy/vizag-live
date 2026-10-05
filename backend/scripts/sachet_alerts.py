"""
sachet_alerts.py — official disaster alerts for Visakhapatnam from NDMA SACHET.

Writes frontend/public/data/alerts.json, read by the notices page. Run by
.github/workflows/sachet_alerts.yml; the push to main deploys through Vercel.
The file changes only when the set of active alerts changes, so a quiet run
commits nothing.

Andhra Pradesh SDMA tags areas as "<district code>-<mandal>" ("vsp-gajuwaka");
IMD and CWC write district names. Both are matched by core.sachet.AreaFilter,
which also requires the alert to name Andhra Pradesh.

    python backend/scripts/sachet_alerts.py
"""
import datetime
import json
import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(_HERE))  # backend/

from core.sachet import AreaFilter, SachetAlert, fetch_alerts  # noqa: E402

OUTPUT = os.path.abspath(os.path.join(_HERE, "..", "..", "frontend", "public", "data", "alerts.json"))

# Visakhapatnam district and the GVMC mandals inside it.
VIZAG = AreaFilter(
    state="Andhra Pradesh",
    codes=("vsp", "vskp"),
    names=("Visakhapatnam", "Vizag", "Bheemunipatnam", "Bheemili", "Anandapuram",
           "Padmanabham", "Pendurthi", "Gajuwaka", "Pedagantyada", "Gopalapatnam",
           "Maharanipeta", "Seethammadhara", "Mulagada", "Chinagadila"),
)
# RSS issuing offices whose CAP files are opened: the state SDMA, IMD's
# Amaravati and Visakhapatnam (cyclone warning) centres, RSMC Chennai, CWC.
OFFICES = ("Andhra Pradesh", "Amaravati", "Visakhapatnam", "Chennai", "CWC", "New Delhi")

_SEVERITY_RANK = {"critical": 0, "high": 1, "medium": 2, "low": 3}
_ISO = "%Y-%m-%dT%H:%M:%SZ"


def _iso(moment):
    return moment.astimezone(datetime.timezone.utc).strftime(_ISO) if moment else None


def _parse_iso(value):
    try:
        return datetime.datetime.strptime(value, _ISO).replace(tzinfo=datetime.timezone.utc)
    except (TypeError, ValueError):
        return None


def to_record(alert: SachetAlert) -> dict:
    return {
        "id": alert.identifier,
        "type": alert.kind,
        "severity": alert.severity,
        "title": alert.headline or f"{alert.event or 'Alert'}: {alert.area}",
        "event": alert.event,
        "message": alert.instruction or alert.description or "",
        "area": alert.area,
        "issuer": alert.sender,
        "issuedAt": _iso(alert.sent or alert.effective),
        "expiresAt": _iso(alert.expires),
        "link": alert.link,
    }


def merge(existing: list, new: list, *, now: datetime.datetime) -> list:
    """Active alerts, one per CAP identifier (newer wins), most severe first."""
    by_id = {}
    for record in [*existing, *new]:
        if not isinstance(record, dict) or not record.get("id"):
            continue
        ends = _parse_iso(record.get("expiresAt"))
        if ends is None or ends <= now:
            continue
        by_id[record["id"]] = record
    return sorted(by_id.values(), key=lambda r: (
        _SEVERITY_RANK.get(r.get("severity"), 9), r.get("expiresAt") or ""))


def load_existing(path: str) -> list:
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return []
    return data if isinstance(data, list) else []


def write_if_changed(records: list, path: str) -> bool:
    text = json.dumps(records, indent=2, ensure_ascii=False) + "\n"
    try:
        with open(path, encoding="utf-8") as f:
            if f.read() == text:
                return False
    except OSError:
        pass
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    return True


def main() -> int:
    import requests

    session = requests.Session()
    session.headers["User-Agent"] = "vizag.live alerts (+https://www.vizag.live)"

    def get(url):
        response = session.get(url, timeout=30)
        response.raise_for_status()
        return response.text

    now = datetime.datetime.now(datetime.timezone.utc)
    existing = load_existing(OUTPUT)
    try:
        alerts = fetch_alerts(VIZAG, offices=OFFICES, now=now, get=get)
    except Exception as e:
        # Keep publishing what is still in force; only expiry changes it.
        print(f"SACHET feed unavailable: {e}")
        alerts = []
    records = merge(existing, [to_record(a) for a in alerts], now=now)
    changed = write_if_changed(records, OUTPUT)
    print(f"{len(records)} active alert(s) for Visakhapatnam; file {'updated' if changed else 'unchanged'}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
