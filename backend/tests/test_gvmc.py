import unittest
from unittest.mock import MagicMock, patch
from agents.gvmc_scraper import GVMCScraper

class TestGVMCResilience(unittest.TestCase):
    @patch('agents.gvmc_scraper.create_client')
    def test_area_not_found_fallback(self, mock_supabase):
        # Setup mock Supabase
        mock_client = MagicMock()
        mock_supabase.return_value = mock_client
        
        # Mock area select to return empty list (area not found)
        mock_client.table().select().eq().execute.side_effect = [
            MagicMock(data=[]), # First call: specific area not found
            MagicMock(data=[{"id": "fallback-id"}]) # Second call: fallback area found
        ]
        
        scraper = GVMCScraper()
        
        # This should NOT crash even if area is missing, thanks to the fallback logic
        scraper.scrape_supply_timings("Non-existent Area")
        
        # Verify that it tried to find a fallback area (limit(1))
        # Note: In a real test we'd verify the exact call sequence
        self.assertTrue(mock_client.table().select().limit.called)

    @patch('agents.gvmc_scraper.create_client')
    def test_database_error_handling(self, mock_supabase):
        # Mock Supabase to raise an exception on insert
        mock_client = MagicMock()
        mock_supabase.return_value = mock_client
        mock_client.table().insert().execute.side_effect = Exception("DB Connection Refused")
        
        scraper = GVMCScraper()
        
        # This should NOT crash because of our new try-except blocks
        try:
            scraper.scrape_reservoir_levels()
            execution_continued = True
        except Exception:
            execution_continued = False
            
        self.assertTrue(execution_continued, "Scraper crashed on database error despite try-except blocks")

if __name__ == '__main__':
    unittest.main()
