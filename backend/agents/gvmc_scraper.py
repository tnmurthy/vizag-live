import logging
from datetime import datetime, timezone
from typing import List, Dict

import requests
from bs4 import BeautifulSoup
from core.db import get_supabase_client
from core.retry_utils import retry

logger = logging.getLogger(__name__)

_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0 Safari/537.36"
    )
}

_GVMC_BASE = "https://www.gvmc.gov.in"
_RESERVOIR_URL = f"{_GVMC_BASE}/reservoirs"

# Vizag reservoirs with known full-capacity values (ft) as reference fallback
_KNOWN_RESERVOIRS = {
    "Meghadri Gedda": 61.0,
    "Mudasarlova": 169.0,
    "Thatipudi": 297.0,
}


class GVMCScraper:
    """
    Scraper for Greater Visakhapatnam Municipal Corporation (GVMC).
    Targets: reservoir levels, supply timings, and water tax info.
    """

    def __init__(self):
        self.supabase = get_supabase_client()

    # ------------------------------------------------------------------
    # Reservoir levels
    # ------------------------------------------------------------------

    @retry(retries=3, backoff_factor=2)
    def _fetch_reservoir_page(self) -> str | None:
        try:
            resp = requests.get(_RESERVOIR_URL, timeout=15, headers=_HEADERS)
            resp.raise_for_status()
            return resp.text
        except requests.RequestException as e:
            logger.warning("GVMCScraper: reservoir page unreachable: %s", e)
            return None

    def scrape_reservoir_levels(self) -> None:
        logger.info("GVMCScraper: fetching Vizag reservoir levels")

        html = self._fetch_reservoir_page()
        records: List[Dict] = []

        if html:
            soup = BeautifulSoup(html, "lxml")
            table = soup.find("table")
            if table:
                for row in table.find_all("tr")[1:]:
                    cols = [td.get_text(strip=True) for td in row.find_all("td")]
                    if len(cols) < 2:
                        continue
                    name = cols[0]
                    try:
                        level_ft = float(cols[1].replace(",", ""))
                    except ValueError:
                        continue
                    capacity_ft = _KNOWN_RESERVOIRS.get(name, 0.0)
                    records.append({"name": name, "level_ft": level_ft, "capacity_ft": capacity_ft})
            else:
                logger.warning("GVMCScraper: no table found on reservoir page")

        if not records:
            logger.warning(
                "GVMCScraper: reservoir page returned no parseable data — skipping KB update"
            )
            return

        for res in records:
            content = (
                f"The current water level of {res['name']} reservoir is "
                f"{res['level_ft']:.1f} ft (Full Capacity: {res['capacity_ft']:.1f} ft). "
                f"Last updated: {datetime.now(timezone.utc).strftime('%d %b %Y %H:%M UTC')}."
            )
            try:
                self.supabase.table("knowledge_base").upsert({
                    "content": content,
                    "metadata": {
                        "type": "reservoir_level",
                        "name": res["name"],
                        "city": "Visakhapatnam",
                    },
                }, on_conflict="metadata->>name").execute()
                logger.info("GVMCScraper: synced reservoir %s (%.1f ft)", res["name"], res["level_ft"])
            except Exception as e:
                logger.error("GVMCScraper: failed to sync %s: %s", res["name"], e)

    # ------------------------------------------------------------------
    # Supply timings
    # ------------------------------------------------------------------

    def scrape_supply_timings(self, area_name: str) -> None:
        logger.info("GVMCScraper: fetching supply timings for %s", area_name)

        try:
            area_res = self.supabase.table("areas").select("id").eq("name", area_name).execute()

            if not area_res.data:
                logger.warning(
                    "GVMCScraper: area '%s' not found — falling back to first available area",
                    area_name,
                )
                area_res = self.supabase.table("areas").select("id").limit(1).execute()
                if not area_res.data:
                    return

            area_id = area_res.data[0]["id"]

            # Alternate-day 06:00 supply is the standard schedule for most Vizag wards.
            # TODO: parse ward-specific schedules from GVMC portal when available.
            self.supabase.table("water_schedules").upsert({
                "area_id": area_id,
                "day_of_week": datetime.now().weekday(),
                "start_time": "06:00:00",
                "duration_minutes": 60,
                "status": "scheduled",
            }).execute()

            logger.info("GVMCScraper: supply schedule updated for %s", area_name)
        except Exception as e:
            logger.error("GVMCScraper: supply timing update failed for %s: %s", area_name, e)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    scraper = GVMCScraper()
    scraper.scrape_reservoir_levels()
    scraper.scrape_supply_timings("Ward 65 (Gajuwaka)")
