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

    def scrape_reservoir_levels(self) -> int:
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
            return 0

        synced = 0
        for res in records:
            # Capacity is stated only when known; "Full Capacity: 0.0 ft" for an
            # unlisted reservoir would be a made-up figure.
            capacity = (
                f" (Full Capacity: {res['capacity_ft']:.1f} ft)" if res["capacity_ft"] else ""
            )
            content = (
                f"The current water level of {res['name']} reservoir is "
                f"{res['level_ft']:.1f} ft{capacity}. "
                f"Last updated: {datetime.now(timezone.utc).strftime('%d %b %Y %H:%M UTC')}."
            )
            try:
                # One row per reservoir: replace the previous reading. (The old
                # upsert used on_conflict="metadata->>name", which is not a
                # column, so every write was rejected.)
                kb = self.supabase.table("knowledge_base")
                kb.delete().eq("metadata->>type", "reservoir_level").eq(
                    "metadata->>name", res["name"]).execute()
                kb.insert({
                    "content": content,
                    "metadata": {
                        "type": "reservoir_level",
                        "name": res["name"],
                        "city": "Visakhapatnam",
                    },
                }).execute()
                synced += 1
                logger.info("GVMCScraper: synced reservoir %s (%.1f ft)", res["name"], res["level_ft"])
            except Exception as e:
                logger.error("GVMCScraper: failed to sync %s: %s", res["name"], e)

    # ------------------------------------------------------------------
    # Supply timings
    # ------------------------------------------------------------------
        return synced

    def scrape_supply_timings(self, area_name: str) -> int:
        """Water supply timings: writes nothing until a real source exists.

        This used to upsert "06:00, 60 minutes, scheduled" for any area (and for
        the first area in the table when the name was unknown), presented as
        GVMC's schedule. GVMC publishes no machine-readable ward schedule, so
        nothing is stored (backlog VZ-17, docs/DATA_STANDARDS.md rule 1).
        Returns the number of rows written.
        """
        logger.info(
            "GVMCScraper: no published supply schedule for %s; nothing stored", area_name
        )
        return 0

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    scraper = GVMCScraper()
    scraper.scrape_reservoir_levels()
    scraper.scrape_supply_timings("Ward 65 (Gajuwaka)")
