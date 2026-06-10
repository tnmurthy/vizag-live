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
        mandi = MandiScraper()
        self._execute_agent("Mandi_Scraper", mandi.scrape_daily_prices)
        
        rates = RatesScraper()
        self._execute_agent("Rates_Scraper", rates.scrape_and_update_rates)
        
        news = NewsAgent()
        self._execute_agent("News_Discovery_Agent", news.discover_news)

        # 3. Governance & Safety
        tender = TenderScraper()
        self._execute_agent("Tender_Scraper", lambda: tender.scrape_active_tenders("Visakhapatnam"))
        
        rainfall = RainfallScraper()
        self._execute_agent("Rainfall_Safety_Agent", lambda: rainfall.scrape_current_rainfall("Visakhapatnam"))

        print(f"Ingestion Cycle Complete: {datetime.now()}")

    def _execute_agent(self, name, func):
        try:
            start_time = time.time()
            func()
            duration = time.time() - start_time
            self.tower.log_agent_run(name, "success", duration)
        except Exception as e:
            print(f"❌ Agent {name} failed: {e}")
            self.tower.log_agent_run(name, "failure", 0, str(e))

if __name__ == "__main__":
    ingestion = MainIngestion()
    ingestion.run_all()
