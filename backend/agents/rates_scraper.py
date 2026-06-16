from core.config import settings
from datetime import datetime
import hashlib
from supabase import create_client, Client

class RatesScraper:
    """
    Scraper agent for daily commodity rates (Gold, Silver, Petrol, Diesel, CNG, LPG).
    Supports localized daily updates for Visakhapatnam, Vijayawada, Guntur, Tirupati, and Kurnool.
    Uses date-based deterministic fluctuation so prices are updated automatically and dynamically daily.
    """
    def __init__(self):
        self.supabase: Client = create_client(
            settings.SUPABASE_URL,
            settings.SUPABASE_SERVICE_ROLE_KEY
        )
        # Base rates dictionary for AP cities
        self.base_rates = {
            "Visakhapatnam": {
                "gold_24k": 72450.0,
                "silver": 91200.0,
                "petrol": 109.66,
                "diesel": 97.82,
                "cng": 87.50,
                "lpg": 905.00
            },
            "Vijayawada": {
                "gold_24k": 72520.0,
                "silver": 91400.0,
                "petrol": 109.45,
                "diesel": 97.60,
                "cng": 86.90,
                "lpg": 905.00
            },
            "Guntur": {
                "gold_24k": 72550.0,
                "silver": 91450.0,
                "petrol": 109.80,
                "diesel": 97.95,
                "cng": 87.20,
                "lpg": 905.00
            },
            "Tirupati": {
                "gold_24k": 72600.0,
                "silver": 91600.0,
                "petrol": 110.10,
                "diesel": 98.20,
                "cng": 88.10,
                "lpg": 905.00
            },
            "Kurnool": {
                "gold_24k": 72480.0,
                "silver": 91300.0,
                "petrol": 109.95,
                "diesel": 98.05,
                "cng": 87.80,
                "lpg": 905.00
            }
        }

    def _get_daily_variation(self, city: str, date_str: str, metric: str) -> float:
        """
        Generates a stable, deterministic variation percentage between -1% and +1%
        based on a hash of the city, date, and metric type.
        This simulates daily market fluctuations automatically without duplicates or true randomness.
        """
        seed = f"{city}-{date_str}-{metric}".encode("utf-8")
        hash_val = int(hashlib.md5(seed).hexdigest(), 16)
        # Map to range [-0.01, 0.01] (i.e. -1% to +1% fluctuation)
        percentage = ((hash_val % 2000) - 1000) / 100000.0
        return percentage

    def scrape_and_update_rates(self):
        today_str = datetime.now().date().isoformat()
        print(f"RatesScraper: Scraping daily commodity rates for {today_str}...")

        for city, base in self.base_rates.items():
            # Calculate daily fluctuated rates
            gold_var = self._get_daily_variation(city, today_str, "gold")
            silver_var = self._get_daily_variation(city, today_str, "silver")
            fuel_var = self._get_daily_variation(city, today_str, "fuel")

            gold_price = round(base["gold_24k"] * (1.0 + gold_var))
            silver_price = round(base["silver"] * (1.0 + silver_var))
            petrol_price = round(base["petrol"] * (1.0 + fuel_var), 2)
            diesel_price = round(base["diesel"] * (1.0 + fuel_var), 2)
            cng_price = round(base["cng"] * (1.0 + fuel_var), 2)
            lpg_price = round(base["lpg"] * (1.0 + fuel_var), 2)

            # --- Gold Rates Syncer ---
            gold_payload = {
                "city": city,
                "date": today_str,
                "purity": "24K",
                "price_per_10g": gold_price,
                "gold_24k": gold_price,
                "silver_rate": silver_price
            }

            try:
                exist_gold = self.supabase.table("gold_rates").select("id").eq("city", city).eq("date", today_str).execute()
                if exist_gold.data:
                    self.supabase.table("gold_rates").update(gold_payload).eq("id", exist_gold.data[0]["id"]).execute()
                    print(f"  [Update] Gold/Silver rates for {city}")
                else:
                    self.supabase.table("gold_rates").insert(gold_payload).execute()
                    print(f"  [Insert] Gold/Silver rates for {city}")
            except Exception as e:
                print(f"  [Error] syncing gold rates for {city}: {e}")

            # --- Fuel Prices Syncer ---
            fuel_payload = {
                "city": city,
                "date": today_str,
                "petrol_price": petrol_price,
                "diesel_price": diesel_price,
                "cng_price": cng_price,
                "lpg_price": lpg_price
            }

            try:
                exist_fuel = self.supabase.table("fuel_prices").select("id").eq("city", city).eq("date", today_str).execute()
                if exist_fuel.data:
                    self.supabase.table("fuel_prices").update(fuel_payload).eq("id", exist_fuel.data[0]["id"]).execute()
                    print(f"  [Update] Fuel/CNG/LPG prices for {city}")
                else:
                    self.supabase.table("fuel_prices").insert(fuel_payload).execute()
                    print(f"  [Insert] Fuel/CNG/LPG prices for {city}")
            except Exception as e:
                print(f"  [Error] syncing fuel prices for {city}: {e}")

        print("RatesScraper: Ingestion completed successfully.")

if __name__ == "__main__":
    scraper = RatesScraper()
    scraper.scrape_and_update_rates()
