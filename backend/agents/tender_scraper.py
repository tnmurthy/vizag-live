import logging
from typing import List, Dict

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

# Correct AP e-Procurement portal (tender.vizag.gov.in does not exist)
_BASE_URL = "https://tender.ap.gov.in"
_SEARCH_URL = f"{_BASE_URL}/tenders/ActiveTenderSearch"


class TenderScraper:
    """
    Scraper for the AP e-Procurement portal (tender.ap.gov.in).
    Targets active tenders for GVMC / Visakhapatnam district.
    Falls back to an empty list (never fake data) when the portal is unavailable.

    Note: The AP e-Procurement portal is largely JavaScript-rendered. If
    scraping success rates are low, consider a Playwright-based approach or
    the AP OpenData API when it becomes available.
    """

    def __init__(self):
        self.supabase: Client = create_client(
            settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
        )

    def _fetch_tenders(self, district_name: str) -> List[Dict]:
        """
        Attempts to fetch active tenders from AP e-Procurement portal.
        Returns a list of tender dicts; empty list on failure.
        """
        try:
            params = {"district": district_name, "status": "active"}
            resp = requests.get(
                _SEARCH_URL, params=params, timeout=20, headers=_HEADERS
            )
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "lxml")

            tenders: List[Dict] = []
            table = soup.find("table")
            if not table:
                logger.warning("TenderScraper: no table found on AP e-Procurement page")
                return []

            for row in table.find_all("tr")[1:]:
                cols = [td.get_text(strip=True) for td in row.find_all("td")]
                if len(cols) < 4:
                    continue

                # A tender without its own id cannot be referenced or
                # de-duplicated, so it is skipped rather than given a made-up id.
                if not cols[0]:
                    continue
                # Budget and deadline are not parsed from this listing yet, so
                # none is stored (was 0 and "30 days from now").
                tenders.append({
                    "tender_id": cols[0],
                    "title": cols[1] or None,
                    "department": cols[2] or None,
                    "budget": None,
                    "deadline": None,
                })

            logger.info("TenderScraper: fetched %d tenders for %s", len(tenders), district_name)
            return tenders

        except requests.RequestException as e:
            logger.warning("TenderScraper: AP e-Procurement unreachable: %s", e)
            return []
        except Exception as e:
            logger.warning("TenderScraper: parse error: %s", e)
            return []

    def scrape_active_tenders(self, district_name: str) -> int:
        logger.info("TenderScraper: fetching active tenders for %s", district_name)
        tenders = self._fetch_tenders(district_name)

        if not tenders:
            logger.warning("TenderScraper: no tenders returned — skipping DB update")
            return 0

        area_res = self.supabase.table("areas").select("id").eq("name", district_name).execute()
        if not area_res.data:
            logger.warning("TenderScraper: district '%s' not found in areas table", district_name)
            return 0

        area_id = area_res.data[0]["id"]

        stored = 0
        for tender in tenders:
            payload = {
                "area_id": area_id,
                "tender_id": tender["tender_id"],
                "title": tender["title"],
                "department": tender["department"],
                "total_budget": tender["budget"],
                "status": "proposed",
                "bid_deadline": tender["deadline"],
                "source_url": _BASE_URL,
            }
            try:
                self.supabase.table("public_works").upsert(
                    payload, on_conflict="tender_id"
                ).execute()
                stored += 1
                logger.info("TenderScraper: upserted tender '%s'", tender["title"])
            except Exception as e:
                logger.error(
                    "TenderScraper: failed to upsert '%s': %s", tender["tender_id"], e
                )
        return stored

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    scraper = TenderScraper()
    scraper.scrape_active_tenders("Visakhapatnam")
