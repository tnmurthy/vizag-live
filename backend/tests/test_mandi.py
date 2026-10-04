"""
MandiScraper contract (AGMARKNET / data.gov.in).

The previous test asserted that an API failure produced "(Fallback)" prices
for several cities. That fabrication was removed when the scraper moved to
AGMARKNET; these tests pin the current contract instead: on failure, write
nothing (docs/DATA_STANDARDS.md, rule 1).

No network: the API page fetch and the Supabase client are both mocked.
"""
import unittest
from unittest.mock import MagicMock, patch

import requests

from agents import mandi_scraper
from agents.mandi_scraper import MandiScraper


def _record(market="Visakhapatnam", commodity="Tomato"):
    return {
        mandi_scraper._F_MARKET: market,
        mandi_scraper._F_COMMODITY: commodity,
        mandi_scraper._F_VARIETY: "Local",
        mandi_scraper._F_GRADE: "FAQ",
        mandi_scraper._F_MIN: "1200",
        mandi_scraper._F_MAX: "1800",
        mandi_scraper._F_MODAL: "1500",
        mandi_scraper._F_ARRIVALS: "12.5",
    }


class TestMandiScraper(unittest.TestCase):
    @patch("agents.mandi_scraper.create_client")
    def test_api_failure_writes_nothing(self, mock_create_client):
        client = MagicMock()
        mock_create_client.return_value = client
        scraper = MandiScraper()

        with patch.object(scraper, "_fetch_page", side_effect=requests.ConnectionError("API down")):
            scraper.scrape_daily_prices()

        client.table.assert_not_called()

    @patch("agents.mandi_scraper.create_client")
    def test_empty_api_response_writes_nothing(self, mock_create_client):
        client = MagicMock()
        mock_create_client.return_value = client
        scraper = MandiScraper()

        with patch.object(scraper, "_fetch_page", return_value={"records": [], "total": 0}):
            scraper.scrape_daily_prices()

        client.table.assert_not_called()

    @patch("agents.mandi_scraper.create_client")
    def test_fetched_records_are_upserted_with_their_source(self, mock_create_client):
        client = MagicMock()
        mock_create_client.return_value = client
        scraper = MandiScraper()

        with patch.object(scraper, "_fetch_page", return_value={"records": [_record()], "total": 1}):
            scraper.scrape_daily_prices()

        client.table.assert_called_with("mandi_prices")
        row = client.table.return_value.upsert.call_args[0][0]
        self.assertEqual(row["commodity"], "Tomato")
        self.assertEqual(row["modal_price"], 1500.0)
        self.assertEqual(row["source"], "AGMARKNET / data.gov.in")
        self.assertNotIn("(Fallback)", row["market"])

    @patch("agents.mandi_scraper.create_client")
    def test_malformed_records_are_skipped(self, mock_create_client):
        client = MagicMock()
        mock_create_client.return_value = client
        scraper = MandiScraper()

        with patch.object(scraper, "_fetch_page", return_value={"records": [_record(market="")], "total": 1}):
            scraper.scrape_daily_prices()

        client.table.return_value.upsert.assert_not_called()


if __name__ == "__main__":
    unittest.main()
