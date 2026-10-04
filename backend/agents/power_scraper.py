import logging
from datetime import datetime
from typing import List, Dict

import requests
from bs4 import BeautifulSoup
from supabase import Client
from core.db import create_client

from core.config import settings
from core.retry_utils import retry

logger = logging.getLogger(__name__)

_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0 Safari/537.36"
    )
}

# APEPDCL public-facing outage/interruption pages
_BASE_URL = "https://www.apeasternpower.com"
_SCHEDULED_URL = f"{_BASE_URL}/ScheduledInterruptions"
_OUTAGE_URL = f"{_BASE_URL}/OutageDetails"


_WHEN_FORMATS = ("%d-%m-%Y %H:%M", "%d/%m/%Y %H:%M", "%d-%m-%Y %I:%M %p",
                 "%d/%m/%Y %I:%M %p", "%Y-%m-%d %H:%M")


def _parse_when(text: str):
    """A date-time stated on the page, or None. Never a guess."""
    for fmt in _WHEN_FORMATS:
        try:
            return datetime.strptime(text.strip(), fmt)
        except ValueError:
            continue
    return None


class PowerScraper:
    """
    Scraper for APEPDCL (Andhra Pradesh Eastern Power Distribution Company).
    Targets the scheduled-interruptions and live-outage pages for Vizag district.
    Returns an empty list (never fake data) when the site is unavailable.
    """

    def __init__(self):
        self.supabase: Client = create_client(
            settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
        )

    # ------------------------------------------------------------------
    # Fetch helpers
    # ------------------------------------------------------------------

    @retry(retries=3, backoff_factor=2)
    def fetch_active_outages(self, district_name: str) -> List[Dict]:
        """
        Attempts to scrape the APEPDCL live outage page.
        Falls back to an empty list if the page is unavailable or structure changed.
        """
        try:
            resp = requests.get(_OUTAGE_URL, timeout=15, headers=_HEADERS)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "lxml")

            outages: List[Dict] = []
            # APEPDCL typically lists outages in a <table> with class containing "table"
            table = soup.find("table")
            if table:
                rows = table.find_all("tr")[1:]  # skip header
                for row in rows:
                    cols = [td.get_text(strip=True) for td in row.find_all("td")]
                    if not cols:
                        continue
                    if len(cols) < 2 or not cols[1]:
                        continue
                    # Only what the page states. No restoration time or customer
                    # count is published, so none is stored.
                    outages.append({
                        "type": "unplanned",
                        "status": "active",
                        "reason": cols[1],
                    })

            logger.info("APEPDCL: fetched %d active outages", len(outages))
            return outages

        except requests.RequestException as e:
            logger.warning("APEPDCL outage page unreachable: %s", e)
            return []
        except Exception as e:
            logger.warning("APEPDCL outage parse error: %s", e)
            return []

    @retry(retries=3, backoff_factor=2)
    def fetch_planned_maintenance(self, district_name: str) -> List[Dict]:
        """
        Attempts to scrape APEPDCL scheduled interruptions page.
        Falls back to an empty list if unavailable.
        """
        try:
            resp = requests.get(_SCHEDULED_URL, timeout=15, headers=_HEADERS)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "lxml")

            planned: List[Dict] = []
            table = soup.find("table")
            if table:
                rows = table.find_all("tr")[1:]
                for row in rows:
                    cols = [td.get_text(strip=True) for td in row.find_all("td")]
                    if not cols:
                        continue
                    # A planned outage is only useful with its real time; rows
                    # without a parseable date/time are skipped, not given a
                    # made-up "tomorrow 08:00-12:00".
                    times = [t for t in (_parse_when(c) for c in cols) if t]
                    if not times or len(cols) < 2:
                        continue
                    planned.append({
                        "type": "planned",
                        "status": "active",
                        "reason": cols[1],
                        "start_time": times[0].isoformat(),
                        "expected_restoration": times[1].isoformat() if len(times) > 1 else None,
                    })

            logger.info("APEPDCL: fetched %d planned maintenance entries", len(planned))
            return planned

        except requests.RequestException as e:
            logger.warning("APEPDCL scheduled page unreachable: %s", e)
            return []
        except Exception as e:
            logger.warning("APEPDCL scheduled parse error: %s", e)
            return []

    # ------------------------------------------------------------------
    # DB persistence wrappers
    # ------------------------------------------------------------------

    def _resolve_area_id(self, district_name: str) -> str | None:
        res = self.supabase.table("areas").select("id").eq("name", district_name).execute()
        return res.data[0]["id"] if res.data else None

    def scrape_active_outages(self, district_name: str) -> List[Dict]:
        logger.info("PowerScraper: fetching active outages for %s", district_name)
        outages = self.fetch_active_outages(district_name)
        if not outages:
            return []

        area_id = self._resolve_area_id(district_name)
        if not area_id:
            logger.warning("PowerScraper: district '%s' not in areas table", district_name)
            return outages

        for outage in outages:
            try:
                # The same outage is listed on every run; record it once.
                existing = (
                    self.supabase.table("power_outages").select("id")
                    .eq("area_id", area_id).eq("reason", outage["reason"]).eq("status", "active")
                    .execute()
                )
                if existing.data:
                    continue
                # start_time defaults to now(): when it was first seen here.
                self.supabase.table("power_outages").insert({
                    "area_id": area_id,
                    "type": outage["type"],
                    "status": outage["status"],
                    "reason": outage["reason"],
                    "affected_customers": None,
                    "expected_restoration": None,
                }).execute()
            except Exception as e:
                logger.error("PowerScraper: failed to insert outage: %s", e)

        return outages

    def scrape_planned_maintenance(self, district_name: str) -> List[Dict]:
        logger.info("PowerScraper: fetching planned maintenance for %s", district_name)
        planned = self.fetch_planned_maintenance(district_name)
        if not planned:
            return []

        area_id = self._resolve_area_id(district_name)
        if not area_id:
            return planned

        for p in planned:
            try:
                self.supabase.table("power_outages").insert({
                    "area_id": area_id,
                    "type": p["type"],
                    "status": p["status"],
                    "reason": p["reason"],
                    "start_time": p["start_time"],
                    "expected_restoration": p["expected_restoration"],
                }).execute()
            except Exception as e:
                logger.error("PowerScraper: failed to insert maintenance: %s", e)

        return planned


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    scraper = PowerScraper()
    scraper.scrape_active_outages("Visakhapatnam")
    scraper.scrape_planned_maintenance("Visakhapatnam")
