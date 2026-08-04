from typing import List, Dict, Optional
from pydantic import BaseModel

class AttractionStatus(BaseModel):
    id: str
    name: str
    type: str
    crowd_level: str # 'Low', 'Moderate', 'High'
    status: str # 'Open', 'Closed', 'Maintenance'
    timings: str
    ticket_price: Optional[str] = None
    wait_time_minutes: int

class TourismAgent:
    """
    Agent responsible for live tracking of tourism spots in Vizag.
    """
    def get_attractions_status(self, area_id: str) -> List[AttractionStatus]:
        # Simulated data for Vizag landmarks
        return [
            AttractionStatus(
                id="T-01",
                name="Kursura Submarine Museum",
                type="Museum",
                crowd_level="High",
                status="Open",
                timings="14:00 - 20:30",
                ticket_price="₹40",
                wait_time_minutes=45
            ),
            AttractionStatus(
                id="T-02",
                name="Kailasagiri Ropeway",
                type="Activity",
                crowd_level="Moderate",
                status="Maintenance",
                timings="10:00 - 20:00",
                ticket_price="₹90",
                wait_time_minutes=0
            ),
            AttractionStatus(
                id="T-03",
                name="Thotlakonda Buddhist Complex",
                type="Heritage",
                crowd_level="Low",
                status="Open",
                timings="09:00 - 17:00",
                ticket_price="Free",
                wait_time_minutes=0
            )
        ]
