"""
GVMCScraper resilience.

The previous tests patched agents.gvmc_scraper.create_client, which the
scraper no longer imports (it uses core.db.get_supabase_client), and the
database-error test never reached the database: it fetched the live GVMC
site and returned early when nothing parsed. These tests mock both the
client and the page fetch so each one exercises the path it names.
"""
import unittest
from unittest.mock import MagicMock, patch

from agents.gvmc_scraper import GVMCScraper

RESERVOIR_HTML = """
<table>
  <tr><th>Reservoir</th><th>Level (ft)</th></tr>
  <tr><td>Meghadri Gedda</td><td>165.2</td></tr>
</table>
"""


class TestGVMCResilience(unittest.TestCase):
    @patch("agents.gvmc_scraper.get_supabase_client")
    def test_area_not_found_falls_back_to_first_area(self, mock_get_client):
        client = MagicMock()
        mock_get_client.return_value = client
        areas = client.table.return_value.select.return_value
        areas.eq.return_value.execute.return_value = MagicMock(data=[])
        areas.limit.return_value.execute.return_value = MagicMock(data=[{"id": "fallback-id"}])

        GVMCScraper().scrape_supply_timings("Non-existent Area")

        areas.limit.assert_called_with(1)
        upserted = client.table.return_value.upsert.call_args[0][0]
        self.assertEqual(upserted["area_id"], "fallback-id")

    @patch("agents.gvmc_scraper.get_supabase_client")
    def test_no_areas_at_all_writes_nothing(self, mock_get_client):
        client = MagicMock()
        mock_get_client.return_value = client
        areas = client.table.return_value.select.return_value
        areas.eq.return_value.execute.return_value = MagicMock(data=[])
        areas.limit.return_value.execute.return_value = MagicMock(data=[])

        GVMCScraper().scrape_supply_timings("Anywhere")

        client.table.return_value.upsert.assert_not_called()

    @patch("agents.gvmc_scraper.get_supabase_client")
    def test_database_error_does_not_crash(self, mock_get_client):
        client = MagicMock()
        mock_get_client.return_value = client
        client.table.return_value.upsert.return_value.execute.side_effect = Exception("DB Connection Refused")

        scraper = GVMCScraper()
        with patch.object(scraper, "_fetch_reservoir_page", return_value=RESERVOIR_HTML):
            scraper.scrape_reservoir_levels()  # must not raise

        client.table.return_value.upsert.assert_called_once()

    @patch("agents.gvmc_scraper.get_supabase_client")
    def test_unreachable_page_writes_nothing(self, mock_get_client):
        client = MagicMock()
        mock_get_client.return_value = client

        scraper = GVMCScraper()
        with patch.object(scraper, "_fetch_reservoir_page", return_value=None):
            scraper.scrape_reservoir_levels()

        client.table.return_value.upsert.assert_not_called()


if __name__ == "__main__":
    unittest.main()
