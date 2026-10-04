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

# AP State Disaster Management Authority — district-wise rainfall dashboard
# (correct AP government URL; tsdps.vizag.gov.in was the Telangana portal)
_APSDMA_URL = "https://rains.apsdma.ap.gov.in/"

# Threshold above which a flood alert is automatically generated (mm)
_FLOOD_ALERT_THRESHOLD_MM = 30.0


class RainfallScraper:
    """
    Scraper for AP SDMA district-wise rainfall data for Visakhapatnam.
    Falls back gracefully (never fake data) when the site is unavailable.
    """

    def __init__(self):
        self.supabase: Client = create_client(
            settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
        )

    def _fetch_rainfall_data(self, district_name: str) -> List[Dict]:
        """
        Attempts to scrape the AP SDMA rains portal for ward/mandal-level rainfall.
        Returns a list of {ward, rainfall_mm, status} dicts; empty list on failure.
        """
        try:
            resp = requests.get(_APSDMA_URL, timeout=15, headers=_HEADERS)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "lxml")

            results: List[Dict] = []
            table = soup.find("table")
            if not table:
                logger.warning("RainfallScraper: no table found on AP SDMA page")
                return []

            for row in table.find_all("tr")[1:]:
                cols = [td.get_text(strip=True) for td in row.find_all("td")]
                if len(cols) < 3:
                    continue

                # Only keep rows for the target district
                if district_name.lower() not in cols[0].lower():
                    continue

                try:
                    rainfall_mm = float(cols[2].replace(",", ""))
                except ValueError:
                    continue

                # IMD classification thresholds
                status = (
                    "heavy" if rainfall_mm > 64.5
                    else "moderate" if rainfall_mm > 15.6
                    else "light"
                )
                results.append({"ward": cols[1], "rainfall_mm": rainfall_mm, "status": status})

            logger.info("RainfallScraper: %d ward records for %s", len(results), district_name)
            return results

        except requests.RequestException as e:
            logger.warning("RainfallScraper: AP SDMA page unreachable: %s", e)
            return []
        except Exception as e:
            logger.warning("RainfallScraper: parse error: %s", e)
            return []

    def scrape_current_rainfall(self, district_name: str) -> int:
        logger.info("RainfallScraper: fetching data for %s", district_name)
        records = self._fetch_rainfall_data(district_name)

        if not records:
            logger.warning("RainfallScraper: no records returned — skipping DB update")
            return 0

        for data in records:
            if data["rainfall_mm"] >= _FLOOD_ALERT_THRESHOLD_MM:
                self._trigger_flood_alert(district_name, data["ward"], data["rainfall_mm"])

        logger.info("RainfallScraper: complete for %s", district_name)
        return len(records)

    def _trigger_flood_alert(self, district: str, ward: str, amount: float) -> None:
        area_res = self.supabase.table("areas").select("id").eq("name", ward).execute()
        area_id = area_res.data[0]["id"] if area_res.data else None

        payload = {
            "area_id": area_id,
            "type": "weather",
            "severity": "warning",
            "title": "HYPER-LOCAL RAIN ALERT",
            "message": (
                f"Heavy rainfall ({amount:.1f} mm) detected in {ward}, {district}. "
                "Risk of water-logging in low-lying areas."
            ),
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        try:
            self.supabase.table("alerts").insert(payload).execute()
            logger.warning("FLOOD ALERT issued for %s (%s)", ward, district)
        except Exception as e:
            logger.error("RainfallScraper: failed to insert alert for %s: %s", ward, e)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    scraper = RainfallScraper()
    scraper.scrape_current_rainfall("Visakhapatnam")
