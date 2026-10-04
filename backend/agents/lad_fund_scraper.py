import logging
from datetime import datetime, timezone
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

# AP Planning & Convergence Department — LAD fund utilization portal
_PLANNING_URL = "https://planning.ap.gov.in/"


class LADFundScraper:
    """
    Scraper for MLA/MP Local Area Development (LAD) Fund utilization data.
    Targets the AP Planning Department portal.

    Note: The AP Planning portal does not expose LAD utilization as a publicly
    parseable table; authenticated access or an official data feed is required
    for production use. This scraper implements the fetch scaffolding and logs a
    warning when data is unavailable — it never returns fake data.
    """

    def __init__(self):
        self.supabase: Client = create_client(
            settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
        )

    def _fetch_lad_data(self) -> List[Dict]:
        """
        Attempts to scrape LAD utilization figures from the AP Planning portal.
        Returns a list of {name, total, spent} dicts; empty list on failure.
        """
        try:
            resp = requests.get(_PLANNING_URL, timeout=20, headers=_HEADERS)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "lxml")

            funds: List[Dict] = []
            # Look for a table containing "LAD" or "Local Area Development"
            for table in soup.find_all("table"):
                header_text = table.get_text(separator=" ", strip=True).lower()
                if "lad" not in header_text and "local area" not in header_text:
                    continue

                for row in table.find_all("tr")[1:]:
                    cols = [td.get_text(strip=True) for td in row.find_all("td")]
                    if len(cols) < 3:
                        continue
                    try:
                        funds.append({
                            "name": cols[0],
                            "total": int(cols[1].replace(",", "").replace("₹", "")),
                            "spent": int(cols[2].replace(",", "").replace("₹", "")),
                        })
                    except ValueError:
                        continue

            if not funds:
                logger.warning(
                    "LADFundScraper: no LAD utilization table found on AP Planning portal. "
                    "This portal may require authentication or the data may be in a different section."
                )

            return funds

        except requests.RequestException as e:
            logger.warning("LADFundScraper: AP Planning portal unreachable: %s", e)
            return []
        except Exception as e:
            logger.warning("LADFundScraper: parse error: %s", e)
            return []

    def scrape_lad_utilization(self) -> None:
        logger.info("LADFundScraper: fetching LAD utilization data")
        funds = self._fetch_lad_data()

        if not funds:
            logger.warning("LADFundScraper: no data returned — skipping DB update")
            return

        updated_at = datetime.now(timezone.utc).isoformat()
        for item in funds:
            try:
                self.supabase.table("officials").update({
                    "total_lad_allocation": item["total"],
                    "spent_lad_funds": item["spent"],
                    "lad_last_updated": updated_at,
                }).eq("name", item["name"]).execute()
                logger.info("LADFundScraper: updated LAD funds for %s", item["name"])
            except Exception as e:
                logger.error("LADFundScraper: failed to update %s: %s", item["name"], e)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    scraper = LADFundScraper()
    scraper.scrape_lad_utilization()
