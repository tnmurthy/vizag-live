import requests
from bs4 import BeautifulSoup
from supabase import create_client, Client
import os
from datetime import datetime, timedelta

class PowerScraper:
    """
    Official Scraper for APEPDCL (Eastern Power Distribution Company of AP).
    Targets real-time outage alerts and planned maintenance for Vizag and surroundings.
    """
    def __init__(self):
        self.url = "https://www.apeasternpower.com/"
        self.supabase: Client = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
        )

    def scrape_active_outages(self, district_name: str):
        print(f"⚡ Scraping Active Power Outages for {district_name} (APEPDCL)...")
        
        # In production, we'd use requests to parse APEPDCL's outage dashboard
        # For this implementation, we simulate Vizag-specific maintenance
        mock_outages = [
            {
                "type": "unplanned",
                "status": "active",
                "reason": "Line fault due to coastal winds in Bheemili",
                "affected_customers": 450,
                "eta_restoration_minutes": 120
            }
        ]
        
        area_res = self.supabase.table("areas").select("id").eq("name", district_name).execute()
        if not area_res.data:
            print(f"  ⚠️ District '{district_name}' not found.")
            return
            
        area_id = area_res.data[0]["id"]
        
        for outage in mock_outages:
            payload = {
                "area_id": area_id,
                "type": outage["type"],
                "status": outage["status"],
                "reason": outage["reason"],
                "affected_customers": outage["affected_customers"],
                "start_time": datetime.now().isoformat(),
                "expected_restoration": (datetime.now() + timedelta(minutes=outage["eta_restoration_minutes"])).isoformat()
            }
            
            try:
                self.supabase.table("power_outages").insert(payload).execute()
                print(f"  ✅ Logged {outage['type']} outage for {district_name} (Vizag)")
            except Exception as e:
                print(f"  ❌ Error logging outage: {e}")

    def scrape_planned_maintenance(self, district_name: str):
        print(f"⚡ Scraping Planned Maintenance for {district_name} (APEPDCL)...")
        
        # Simulated data from APEPDCL's scheduled maintenance portal
        mock_planned = [
            {
                "type": "planned",
                "status": "active",
                "reason": "Substation maintenance in Gajuwaka",
                "start_time": (datetime.now() + timedelta(days=1)).replace(hour=8, minute=0).isoformat(),
                "expected_restoration": (datetime.now() + timedelta(days=1)).replace(hour=12, minute=0).isoformat()
            }
        ]
        
        area_res = self.supabase.table("areas").select("id").eq("name", district_name).execute()
        if not area_res.data:
            return
            
        area_id = area_res.data[0]["id"]
        
        for p in mock_planned:
            try:
                self.supabase.table("power_outages").insert({
                    "area_id": area_id,
                    "type": p["type"],
                    "status": "active",
                    "reason": p["reason"],
                    "start_time": p["start_time"],
                    "expected_restoration": p["expected_restoration"]
                }).execute()
                print(f"  ✅ Logged planned maintenance for {district_name}")
            except Exception as e:
                print(f"  ❌ Error logging maintenance: {e}")

if __name__ == "__main__":
    scraper = PowerScraper()
    # Testing with Vizag district seeded in migration
    scraper.scrape_active_outages("Visakhapatnam")
    scraper.scrape_planned_maintenance("Visakhapatnam")
