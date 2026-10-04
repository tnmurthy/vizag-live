"""
UDISE+ Schools Scraper — data.gov.in Open API
==============================================
Fetches school-level data for Visakhapatnam district, Andhra Pradesh, from the
UDISE+ (Unified District Information System for Education) dataset published on
data.gov.in.

How to find the resource ID:
  1. Visit https://data.gov.in/catalog/school-report-cards
  2. Filter by State = "Andhra Pradesh"
  3. Copy the resource UUID from the API Explorer tab
  4. Set UDISE_RESOURCE_ID in backend/.env

The same AGMARKNET_API_KEY works for all data.gov.in resources.

UDISE+ is updated once per academic year (typically September/October after July start).
Schedule this scraper to run quarterly — it is idempotent.

Never returns fake data — empty list on any failure.
"""
import logging
from datetime import datetime, timezone
from typing import Dict, List, Optional

import requests
from supabase import Client
from core.db import create_client

from core.config import settings
from core.retry_utils import retry

logger = logging.getLogger(__name__)

_API_BASE = "https://api.data.gov.in/resource/{resource_id}"
_DISTRICT = "Visakhapatnam"
_STATE = "Andhra Pradesh"
_PAGE_SIZE = 100


# ---------------------------------------------------------------------------
# Management / level normalisation maps
# ---------------------------------------------------------------------------
_MANAGEMENT_GROUP = {
    "government": "govt",
    "govt": "govt",
    "state govt": "govt",
    "local body": "govt",
    "government aided": "aided",
    "govt aided": "aided",
    "aided": "aided",
    "private unaided": "private",
    "private un-aided": "private",
    "unaided": "private",
    "central government": "central",
    "central govt": "central",
    "kendriya vidyalaya": "central",
    "navodaya vidyalaya": "central",
}

_SCHOOL_LEVEL = {
    "primary": "primary",
    "pre primary": "primary",
    "upper primary": "upper_primary",
    "middle": "upper_primary",
    "high school": "secondary",
    "secondary": "secondary",
    "higher secondary": "senior_secondary",
    "senior secondary": "senior_secondary",
    "higher sec": "senior_secondary",
}


def _normalise_management(raw: str) -> str:
    key = (raw or "").lower().strip()
    for fragment, group in _MANAGEMENT_GROUP.items():
        if fragment in key:
            return group
    return "private"


def _normalise_level(raw: str) -> str:
    key = (raw or "").lower().strip()
    for fragment, level in _SCHOOL_LEVEL.items():
        if fragment in key:
            return level
    return "secondary"


def _safe_int(value, default: int = 0) -> int:
    try:
        return int(str(value or default).replace(",", "").strip() or default)
    except (ValueError, TypeError):
        return default


def _safe_float(value, default: Optional[float] = None) -> Optional[float]:
    if value is None:
        return default
    try:
        return float(str(value).replace(",", "").strip())
    except (ValueError, TypeError):
        return default


class SchoolsScraper:
    """
    Fetches UDISE+ school data for Visakhapatnam via the data.gov.in API.
    Upserts on udise_code; idempotent and safe to re-run.
    """

    def __init__(self):
        self.supabase: Client = create_client(
            settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
        )
        self.api_key: str = settings.AGMARKNET_API_KEY  # shared data.gov.in key
        self.resource_id: str = settings.UDISE_RESOURCE_ID

    # ------------------------------------------------------------------
    # API fetching
    # ------------------------------------------------------------------

    @retry(retries=3, backoff_factor=2)
    def _fetch_page(self, offset: int) -> Dict:
        url = _API_BASE.format(resource_id=self.resource_id)
        resp = requests.get(
            url,
            params={
                "api-key": self.api_key,
                "format": "json",
                "offset": offset,
                "limit": _PAGE_SIZE,
                "filters[State.keyword]": _STATE,
                "filters[District.keyword]": _DISTRICT,
            },
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()

    def _fetch_all(self) -> List[Dict]:
        if not self.resource_id:
            logger.warning(
                "SchoolsScraper: UDISE_RESOURCE_ID not configured. "
                "Find the resource ID at https://data.gov.in/catalog/school-report-cards "
                "and set it in backend/.env"
            )
            return []

        all_records: List[Dict] = []
        offset = 0

        try:
            while True:
                data = self._fetch_page(offset)
                records: List[Dict] = data.get("records") or []
                if not records:
                    break
                all_records.extend(records)
                total = int(data.get("total") or 0)
                offset += _PAGE_SIZE
                if offset >= total:
                    break

        except requests.RequestException as e:
            logger.warning("SchoolsScraper: data.gov.in API unreachable: %s", e)
        except Exception as e:
            logger.warning("SchoolsScraper: unexpected error: %s", e)

        logger.info("SchoolsScraper: fetched %d raw records", len(all_records))
        return all_records

    # ------------------------------------------------------------------
    # Record mapping
    # ------------------------------------------------------------------

    def _to_db_row(self, rec: Dict) -> Optional[Dict]:
        """
        Map a raw UDISE+ API record to a schools DB row.
        Field names vary by dataset — we try multiple candidates.
        """
        school_name = (
            rec.get("School_Name")
            or rec.get("school_name")
            or rec.get("Name_of_School")
            or ""
        ).strip()

        if not school_name:
            return None

        udise_code = str(
            rec.get("UDISE_CODE")
            or rec.get("udise_code")
            or rec.get("Udise_Code")
            or ""
        ).strip()

        management_raw = (
            rec.get("Management")
            or rec.get("management")
            or rec.get("School_Management")
            or ""
        )
        category_raw = (
            rec.get("School_Category")
            or rec.get("school_category")
            or rec.get("Category")
            or ""
        )
        medium_raw = (
            rec.get("Medium_of_Instruction")
            or rec.get("Medium")
            or rec.get("medium")
            or ""
        )
        gender_raw = (rec.get("School_Type") or rec.get("Gender") or "co_ed").lower()
        if "boy" in gender_raw:
            gender_type = "boys"
        elif "girl" in gender_raw:
            gender_type = "girls"
        else:
            gender_type = "co_ed"

        total_enrolment = _safe_int(
            rec.get("Total_Enrolment")
            or rec.get("total_enrolment")
            or rec.get("Enrolment")
        )
        boys_enrolment = _safe_int(
            rec.get("Boys_Enrolment") or rec.get("boys_enrolment")
        )
        girls_enrolment = _safe_int(
            rec.get("Girls_Enrolment") or rec.get("girls_enrolment")
        )
        total_teachers = _safe_int(
            rec.get("Total_Teachers")
            or rec.get("total_teachers")
            or rec.get("Teachers")
        )
        pass_pct = _safe_float(
            rec.get("Pass_Percentage")
            or rec.get("pass_percentage")
            or rec.get("PassPercentage")
        )

        block_name = (
            rec.get("Block_Name")
            or rec.get("block_name")
            or rec.get("Mandal")
            or ""
        ).strip()
        village = (rec.get("Village") or rec.get("village") or "").strip()
        pincode = str(rec.get("Pincode") or rec.get("pincode") or "").strip()
        academic_year = (
            rec.get("Academic_Year")
            or rec.get("academic_year")
            or rec.get("Year")
            or ""
        ).strip()

        management_group = _normalise_management(management_raw)
        school_level = _normalise_level(category_raw)

        return {
            "udise_code": udise_code or None,
            "school_name": school_name,
            "management": str(management_raw).strip(),
            "management_group": management_group,
            "school_category": str(category_raw).strip(),
            "school_level": school_level,
            "medium": str(medium_raw).strip(),
            "gender_type": gender_type,
            "total_enrolment": total_enrolment,
            "boys_enrolment": boys_enrolment,
            "girls_enrolment": girls_enrolment,
            "total_teachers": total_teachers,
            "pass_percentage": pass_pct,
            "block_name": block_name or None,
            "village": village or None,
            "pincode": pincode or None,
            "academic_year": academic_year or None,
            "district": _DISTRICT,
            "state": _STATE,
            "city": _DISTRICT,
            "source": "UDISE+ / data.gov.in",
            "source_url": _API_BASE.format(resource_id=self.resource_id),
            "last_updated": datetime.now(timezone.utc).isoformat(),
        }

    # ------------------------------------------------------------------
    # Main entry point
    # ------------------------------------------------------------------

    def scrape_schools(self) -> int:
        logger.info("SchoolsScraper: starting UDISE+ ingestion for %s", _DISTRICT)

        raw_records = self._fetch_all()
        if not raw_records:
            logger.warning("SchoolsScraper: no records returned — skipping DB update")
            return 0

        rows = [r for rec in raw_records if (r := self._to_db_row(rec))]
        logger.info("SchoolsScraper: %d valid school rows to upsert", len(rows))

        ok = 0
        for row in rows:
            try:
                if row.get("udise_code"):
                    self.supabase.table("schools").upsert(
                        row, on_conflict="udise_code"
                    ).execute()
                else:
                    # No UDISE code — upsert on name + block to avoid duplicates
                    existing = (
                        self.supabase.table("schools")
                        .select("id")
                        .eq("school_name", row["school_name"])
                        .eq("block_name", row.get("block_name") or "")
                        .execute()
                    )
                    if existing.data:
                        self.supabase.table("schools").update(row).eq(
                            "id", existing.data[0]["id"]
                        ).execute()
                    else:
                        self.supabase.table("schools").insert(row).execute()
                ok += 1
                logger.debug("SchoolsScraper: upserted '%s'", row["school_name"])
            except Exception as e:
                logger.error(
                    "SchoolsScraper: upsert failed for '%s': %s", row["school_name"], e
                )

        logger.info(
            "SchoolsScraper: complete — %d/%d rows upserted for %s",
            ok, len(rows), _DISTRICT,
        )
        return ok

# ---------------------------------------------------------------------------
# Standalone runner
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    scraper = SchoolsScraper()
    scraper.scrape_schools()
