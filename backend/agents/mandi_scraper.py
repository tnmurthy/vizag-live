"""
AGMARKNET commodity price scraper — data.gov.in Open API
Resource ID: 9ef84268-d588-465a-a308-a864a43d0070

Fetches live daily mandi (wholesale market) prices for Visakhapatnam district,
Andhra Pradesh, and upserts them to the mandi_prices table.

Never returns fake data — empty list on any API failure.
"""
import logging
from datetime import date, datetime, timezone
from typing import Dict, List, Optional

import requests
from supabase import Client
from core.db import create_client

from core.config import settings
from core.retry_utils import retry

logger = logging.getLogger(__name__)

_API_BASE = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070"
_DISTRICT = "Visakhapatnam"
_STATE = "Andhra Pradesh"
_PAGE_SIZE = 100

# Field names in the data.gov.in AGMARKNET response (OData-style encoding)
_F_MARKET = "Market"
_F_COMMODITY = "Commodity"
_F_VARIETY = "Variety"
_F_GRADE = "Grade"
_F_MIN = "Min_x0020_Price"
_F_MAX = "Max_x0020_Price"
_F_MODAL = "Modal_x0020_Price"
_F_ARRIVALS = "Arrivals_x0020__x0028_Tonnes_x0029_"


def _safe_float(value, default: float = 0.0) -> float:
    """Parse a price/numeric string gracefully."""
    if value is None:
        return default
    try:
        return float(str(value).replace(",", "").strip() or default)
    except (ValueError, TypeError):
        return default


class MandiScraper:
    """
    Fetches live AGMARKNET data from data.gov.in for Visakhapatnam district.
    Upserts into mandi_prices on (market, commodity, date).
    """

    def __init__(self):
        self.supabase: Client = create_client(
            settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
        )
        self.api_key: str = settings.AGMARKNET_API_KEY

    # ------------------------------------------------------------------
    # API fetching
    # ------------------------------------------------------------------

    @retry(retries=3, backoff_factor=2)
    def _fetch_page(self, offset: int, arrival_date: str) -> Dict:
        """Fetch one paginated page from data.gov.in AGMARKNET API."""
        resp = requests.get(
            _API_BASE,
            params={
                "api-key": self.api_key,
                "format": "json",
                "offset": offset,
                "limit": _PAGE_SIZE,
                "filters[State.keyword]": _STATE,
                "filters[District.keyword]": _DISTRICT,
                "filters[Arrival_Date]": arrival_date,
            },
            timeout=20,
        )
        resp.raise_for_status()
        return resp.json()

    def _fetch_all(self, arrival_date: str) -> List[Dict]:
        """
        Paginate through the API and return all records for the given date.
        arrival_date must be in DD/MM/YYYY format (AGMARKNET convention).
        """
        all_records: List[Dict] = []
        offset = 0

        try:
            while True:
                data = self._fetch_page(offset, arrival_date)
                records: List[Dict] = data.get("records") or []
                if not records:
                    break
                all_records.extend(records)
                total = int(data.get("total") or 0)
                offset += _PAGE_SIZE
                if offset >= total:
                    break

        except requests.RequestException as e:
            logger.warning("MandiScraper: data.gov.in API unreachable: %s", e)
        except Exception as e:
            logger.warning("MandiScraper: unexpected API error: %s", e)

        logger.info(
            "MandiScraper: fetched %d raw records for %s / %s",
            len(all_records), _DISTRICT, arrival_date,
        )
        return all_records

    # ------------------------------------------------------------------
    # Data mapping
    # ------------------------------------------------------------------

    def _to_db_row(self, rec: Dict, today_iso: str) -> Optional[Dict]:
        """
        Map a raw AGMARKNET API record to a mandi_prices DB row.
        Returns None if the record is malformed.
        """
        market = (rec.get(_F_MARKET) or "").strip()
        commodity = (rec.get(_F_COMMODITY) or "").strip()
        if not market or not commodity:
            return None

        return {
            "market": market,
            "city": _DISTRICT,
            "state": _STATE,
            "commodity": commodity,
            "variety": (rec.get(_F_VARIETY) or "").strip(),
            "grade": (rec.get(_F_GRADE) or "").strip(),
            "min_price": _safe_float(rec.get(_F_MIN)),
            "max_price": _safe_float(rec.get(_F_MAX)),
            "modal_price": _safe_float(rec.get(_F_MODAL)),
            "arrivals_tonnes": _safe_float(rec.get(_F_ARRIVALS)),
            "unit": "Quintal",
            "date": today_iso,
            "source": "AGMARKNET / data.gov.in",
            "source_url": _API_BASE,
            "last_updated": datetime.now(timezone.utc).isoformat(),
        }

    # ------------------------------------------------------------------
    # Main entry point
    # ------------------------------------------------------------------

    def scrape_daily_prices(self) -> int:
        today = date.today()
        today_iso = today.isoformat()              # YYYY-MM-DD for DB
        arrival_date = today.strftime("%d/%m/%Y")  # DD/MM/YYYY for API

        logger.info("MandiScraper: starting AGMARKNET ingestion for %s", arrival_date)

        raw_records = self._fetch_all(arrival_date)
        if not raw_records:
            logger.warning(
                "MandiScraper: API returned no records for %s — skipping DB update", arrival_date
            )
            return 0

        rows = [row for rec in raw_records if (row := self._to_db_row(rec, today_iso))]
        logger.info("MandiScraper: %d valid rows to upsert", len(rows))

        ok = 0
        for row in rows:
            try:
                self.supabase.table("mandi_prices").upsert(
                    row, on_conflict="market,commodity,date"
                ).execute()
                ok += 1
                logger.debug(
                    "MandiScraper: upserted %s at %s (modal ₹%.0f/qtl)",
                    row["commodity"], row["market"], row["modal_price"],
                )
            except Exception as e:
                logger.error(
                    "MandiScraper: upsert failed for %s / %s: %s",
                    row["commodity"], row["market"], e,
                )

        logger.info(
            "MandiScraper: ingestion complete — %d/%d rows upserted for %s",
            ok, len(rows), today_iso,
        )
        return ok

# ---------------------------------------------------------------------------
# Standalone runner
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    scraper = MandiScraper()
    scraper.scrape_daily_prices()
