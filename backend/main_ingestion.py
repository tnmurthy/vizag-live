import os
import time
from datetime import datetime
from agents.gvmc_scraper import GVMCScraper
from agents.power_scraper import PowerScraper
from agents.mandi_scraper import MandiScraper
from agents.rates_scraper import RatesScraper
from agents.news_agent import NewsAgent
from agents.tender_scraper import TenderScraper
from agents.rainfall_scraper import RainfallScraper
from agents.monitoring_tower import MonitoringTower
from agents.schools_scraper import SchoolsScraper

class MainIngestion:
    """
    Orchestrates all agents to perform scheduled data ingestion.
    """
    def __init__(self):
        self.tower = MonitoringTower()

    def run_all(self):
        print(f"Starting Global Ingestion Cycle: {datetime.now()}")
        
        # 1. Utility Scrapers
        gvmc = GVMCScraper()
        self._execute_agent("GVMC_Scraper", gvmc.scrape_reservoir_levels)
        self._execute_agent("GVMC_Timings", lambda: gvmc.scrape_supply_timings("Visakhapatnam"))

        power = PowerScraper()
        self._execute_agent("Power_Outage_Scraper", lambda: power.scrape_active_outages("Visakhapatnam"))
        
        # 2. Market & News
        # MandiScraper now calls the live AGMARKNET data.gov.in API.
        # Requires AGMARKNET_API_KEY in .env  (free: https://data.gov.in/user/register)
        mandi = MandiScraper()
        self._execute_agent("Mandi_AGMARKNET", mandi.scrape_daily_prices)
        
        rates = RatesScraper()
        self._execute_agent("Rates_Scraper", rates.scrape_and_update_rates)
        
        news = NewsAgent()
        self._execute_agent("News_Discovery_Agent", news.discover_news)

        # 3. Governance & Safety
        tender = TenderScraper()
        self._execute_agent("Tender_Scraper", lambda: tender.scrape_active_tenders("Visakhapatnam"))
        
        rainfall = RainfallScraper()
        self._execute_agent("Rainfall_Safety_Agent", lambda: rainfall.scrape_current_rainfall("Visakhapatnam"))

        # 4. Schools (UDISE+ — runs weekly; idempotent)
        # Requires UDISE_RESOURCE_ID in .env — find at data.gov.in/catalog/school-report-cards
        schools = SchoolsScraper()
        self._execute_agent("Schools_UDISE", schools.scrape_schools)

        print(f"Ingestion Cycle Complete: {datetime.now()}")

    def _execute_agent(self, name, func):
        try:
            start_time = time.time()
            result = func()
            duration = time.time() - start_time
            # Agents return how much they stored (an int or a list of rows).
            if isinstance(result, bool) or result is None:
                items = None
            elif isinstance(result, int):
                items = result
            elif isinstance(result, (list, tuple)):
                items = len(result)
            else:
                items = None
            self.tower.log_agent_run(name, "success", duration, items=items)
        except Exception as e:
            print(f"❌ Agent {name} failed: {e}")
            self.tower.log_agent_run(name, "failure", 0, str(e))

if __name__ == "__main__":
    ingestion = MainIngestion()
    ingestion.run_all()
