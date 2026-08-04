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
        # Simulated logic for the stub
        # In real app, we'd fetch from APSRTC Live Track API
        return [
            TransitArrival(
                id="B-10K",
                type="bus",
                route="10K (RTC Complex to Kailasagiri)",
                station="RTC Complex / Dwaraka Nagar",
                eta_minutes=4,
                status="On-time",
                platform="Platform 2"
            ),
            TransitArrival(
                id="B-38Y",
                type="bus",
                route="38Y (Duvvada to RTC Complex)",
                station="Duvvada Station",
                eta_minutes=12,
                status="Delayed",
                platform="Bus Stop"
            )
        ]
