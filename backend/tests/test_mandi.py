import unittest
from unittest.mock import MagicMock, patch
from agents.mandi_scraper import MandiScraper

class TestMandiResilience(unittest.TestCase):
    @patch('agents.mandi_scraper.create_client')
    def test_expanded_fallback_logic(self, mock_supabase):
        # Initialize scraper
        scraper = MandiScraper()
        
        # Force a failure in the main fetch method to trigger fallback
        with patch.object(scraper, 'fetch_mandi_data', side_effect=Exception("API Down")):
            data = scraper.scrape_daily_prices()
            
            # Verify the fallback generated data for multiple cities
            cities_in_fallback = set(item['city'] for item in data)
            self.assertIn("Visakhapatnam", cities_in_fallback)
            self.assertIn("Vijayawada", cities_in_fallback)
            self.assertIn("Guntur", cities_in_fallback)
            
            # Verify that fallback prices are present for base commodities
            commodities = [item['commodity'] for item in data]
            self.assertIn("Tomato", commodities)
            self.assertIn("Onion", commodities)
            
            # Ensure "Fallback" indicator is in the market name
            for item in data:
                self.assertIn("(Fallback)", item['market'])

if __name__ == '__main__':
    unittest.main()
