from typing import List, Dict
from pydantic import BaseModel

class HealthFacility(BaseModel):
    id: str
    name: str
    type: str
    address: str
    phone: str
    timings: str

class HealthcareAgent:
    def get_nearby_facilities(self, area_id: str) -> List[HealthFacility]:
        # Simulated logic - in real app query healthcare_facilities
        return [
            HealthFacility(
                id="H-01",
                name="YSR UPHC Gajuwaka",
                type="YSR Urban Primary Health Centre",
                address="Near Sector 4, Gajuwaka",
                phone="0891-1234567",
                timings="09:00 AM - 04:00 PM"
            ),
            HealthFacility(
                id="H-02",
                name="YSR UPHC PM Palem",
                type="YSR Urban Primary Health Centre",
                address="Near IT Hill No 1, Madhurawada",
                phone="0891-8765432",
                timings="09:00 AM - 04:00 PM"
            )
        ]
