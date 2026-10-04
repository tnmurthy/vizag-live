import os
import sys

# Run as `python backend/scripts/<name>.py`: make core.* importable.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import os
from supabase import Client
from core.db import create_client
from datetime import datetime

def seed_vizag_data():
    """
    Seeds essential mock data for Visakhapatnam to ensure the portal is 'Alive' on first boot.
    """
    sb: Client = create_client(
        os.environ.get("SUPABASE_URL"),
        os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    )

    districts = [
        "Srikakulam", "Parvathipuram Manyam", "Vizianagaram", "Visakhapatnam", 
        "Alluri Sitharama Raju", "Anakapalli", "Kakinada", "East Godavari", 
        "Dr. B.R. Ambedkar Konaseema", "Eluru", "West Godavari", "NTR", 
        "Krishna", "Palnadu", "Guntur", "Bapatla", "Prakasam", "SPSR Nellore", 
        "Kurnool", "Nandyal", "Anantapur", "Sri Sathya Sai", "YSR Kadapa", 
        "Annamayya", "Tirupati", "Chittoor"
    ]

    print(f"🌱 Seeding Vizag-centric mock data...")

    # 1. Seed News
    news_items = [
        {
            "title": "Vizag IT Park Expansion Phase II Approved",
            "content": "The state cabinet has cleared the proposal for 200 acres expansion near Madhurawada.",
            "category": "governance",
            "area": "Visakhapatnam",
            "ai_relevance_score": 95,
            "is_verified": True
        },
        {
            "title": "New Beach Safety Protocols at RK Beach",
            "content": "GVMC to install advanced surveillance and lifeguard towers for better tourist safety.",
            "category": "safety",
            "area": "Visakhapatnam",
            "ai_relevance_score": 88,
            "is_verified": True
        }
    ]

    for item in news_items:
        try:
            sb.table("news").insert(item).execute()
            print(f"  ✅ Seeded News: {item['title']}")
        except Exception as e:
            print(f"  ❌ Failed to seed news: {e}")

    print("🏁 Vizag Seeding Complete.")

if __name__ == "__main__":
    seed_vizag_data()
