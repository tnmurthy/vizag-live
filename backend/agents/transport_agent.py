from typing import List, Dict
from pydantic import BaseModel

class TransitArrival(BaseModel):
    id: str
    type: str
    route: str
    station: str
    eta_minutes: int
    status: str # On-time, Delayed, Cancelled
    platform: str = None

class TransportAgent:
    def get_live_arrivals(self, area_id: str, transit_type: str = 'train') -> List[TransitArrival]:
        """No live transit feed is connected, so this returns nothing. It used to
        return two fixed buses (10K, 38Y) with ETAs and on-time status (VL-TL45)."""
        return []

