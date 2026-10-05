import logging
import re
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional, Tuple

import requests
from bs4 import BeautifulSoup
from supabase import Client
from core.db import create_client

from core.config import settings

logger = logging.getLogger(__name__)

_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0 Safari/537.36"
    )
}

# AP Directorate of Economics and Statistics automatic weather stations:
# 24-hour cumulative rainfall per station, with the period it covers.
# (rains.apsdma.ap.gov.in, the previous source, no longer resolves: VZ-19.)
_SOURCE_URL = "http://desweather.ap.gov.in/Realtime/Rainfall24.jsp"

_IST = timezone(timedelta(hours=5, minutes=30))
_PERIOD_RE = re.compile(
    r"Data from\s+(\d{2}/\d{2}/\d{4} \d{1,2}:\d{2} [AP]M)\s+to\s+(\d{2}/\d{2}/\d{4} \d{1,2}:\d{2} [AP]M)"
)
_CELLS_PER_ROW = 6  # SNo, ID, District, Mandal, Location, Cum_Rainfall(mm)

# IMD 24-hour rainfall categories (mm): (lower bound, label, alert severity).
_IMD_CATEGORIES = (
    (204.5, "extremely heavy", "critical"),
    (115.6, "very heavy", "critical"),
    (64.5, "heavy", "warning"),
)


def imd_category(mm: float) -> Optional[str]:
    """IMD category for a 24-hour total, or None below 'heavy'."""
    for lower, label, _ in _IMD_CATEGORIES:
        if mm >= lower:
            return label
    return None


def _severity(mm: float) -> Optional[str]:
    for lower, _, severity in _IMD_CATEGORIES:
        if mm >= lower:
            return severity
    return None


def _parse_ist(text: str) -> datetime:
    return datetime.strptime(text, "%d/%m/%Y %I:%M %p").replace(tzinfo=_IST)


def parse_rainfall24(html: str, district: str) -> Tuple[Optional[Tuple[datetime, datetime]], List[Dict]]:
    """((period_start, period_end), readings) for one district's stations.

    The table never closes its rows, so cells are read in sequence in groups
    of six. A page without the period caption yields (None, []): readings
    without a stated period are not stored.
    """
    caption = _PERIOD_RE.search(re.sub(r"\s+", " ", html))
    if not caption:
        return None, []
    period = (_parse_ist(caption.group(1)), _parse_ist(caption.group(2)))

    table = BeautifulSoup(html, "html.parser").find("table", id="table")
    if table is None:
        return period, []
    cells = [td.get_text(" ", strip=True) for td in table.find_all("td")]

    readings: List[Dict] = []
    for i in range(_CELLS_PER_ROW, len(cells) - _CELLS_PER_ROW + 1, _CELLS_PER_ROW):
        _, station_id, row_district, mandal, location, mm = cells[i:i + _CELLS_PER_ROW]
        if row_district.strip().lower() != district.lower() or not station_id.isdigit():
            continue
        try:
            value = float(mm.replace(",", ""))
        except ValueError:
            continue
        readings.append({"station_id": station_id, "mandal": mandal, "location": location, "mm": value})
    return period, readings


class RainfallScraper:
    """24-hour rainfall for every automatic weather station in a district.

    Stores each station's reading for the stated period (re-running the same
    period updates it) and raises one alert per station per period when the
    total reaches IMD 'heavy' (64.5 mm). It used to alert at 30 mm, call it
    heavy, and repeat the alert on every run.
    """

    def __init__(self):
        self.supabase: Client = create_client(
            settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
        )

    def _fetch(self) -> Optional[str]:
        try:
            resp = requests.get(_SOURCE_URL, timeout=30, headers=_HEADERS)
            resp.raise_for_status()
            return resp.text
        except requests.RequestException as e:
            logger.warning("RainfallScraper: AP DES weather page unreachable: %s", e)
            return None

    def scrape_current_rainfall(self, district_name: str) -> int:
        """Returns the number of station readings stored."""
        logger.info("RainfallScraper: fetching 24-hour rainfall for %s", district_name)
        html = self._fetch()
        if not html:
            return 0
        period, readings = parse_rainfall24(html, district_name)
        if not period or not readings:
            logger.warning("RainfallScraper: no readings for %s on the page", district_name)
            return 0

        start, end = period
        rows = [
            {
                "station_id": r["station_id"],
                "mandal": r["mandal"],
                "location": r["location"],
                "mm_recorded": r["mm"],
                "flood_alert": imd_category(r["mm"]) is not None,
                "period_start": start.astimezone(timezone.utc).isoformat(),
                "period_end": end.astimezone(timezone.utc).isoformat(),
                "recorded_at": end.astimezone(timezone.utc).isoformat(),
            }
            for r in readings
        ]
        try:
            self.supabase.table("rainfall_data").upsert(rows, on_conflict="station_id,period_end").execute()
        except Exception as e:
            logger.error("RainfallScraper: failed to store readings: %s", e)
            return 0

        for r in readings:
            if imd_category(r["mm"]):
                self._alert(district_name, r, start, end)

        logger.info("RainfallScraper: stored %d readings for %s", len(rows), district_name)
        return len(rows)

    def _alert(self, district: str, reading: Dict, start: datetime, end: datetime) -> None:
        span = f"{start.strftime('%d %b %H:%M')} to {end.strftime('%d %b %H:%M')} IST"
        message = (
            f"{imd_category(reading['mm']).capitalize()} rainfall: {reading['mm']:.1f} mm at "
            f"{reading['location']} ({reading['mandal']}, {district}), {span}. "
            "Source: AP DES automatic weather station. Risk of water-logging in low-lying areas."
        )
        try:
            existing = self.supabase.table("alerts").select("id").eq("message", message).execute()
            if existing.data:
                return
            self.supabase.table("alerts").insert({
                "type": "weather",
                "severity": _severity(reading["mm"]),
                "title": "Heavy rainfall",
                "message": message,
                "location": reading["location"],
                "is_active": True,
            }).execute()
            logger.warning("Rain alert: %s", message)
        except Exception as e:
            logger.error("RainfallScraper: failed to record alert for %s: %s", reading["location"], e)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    RainfallScraper().scrape_current_rainfall("Visakhapatnam")
