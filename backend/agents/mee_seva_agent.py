from typing import List, Dict
from pydantic import BaseModel

class MeeSevaCenter(BaseModel):
    id: str
    name: str
    address: str
    phone: str
    lat: float
    lng: float
    services: List[str]

class MeeSevaAgent:
    def get_nearby_centers(self, area_id: str) -> List[MeeSevaCenter]:
        # Simulated logic - in real app query mee_seva_centers table
        return [
            MeeSevaCenter(
                id="M-01",
                name="Gajuwaka Mee Seva",
                address="Sector 2, Gajuwaka Main Road",
                phone="0891-2345678",
                lat=17.6800,
                lng=83.2000,
                services=["Aadhar", "Income", "Caste", "Passport"]
            ),
            MeeSevaCenter(
                id="M-02",
                name="Madhurawada Service Point",
                address="Near Rama Naidu Studio, Madhurawada",
                phone="0891-9876543",
                lat=17.7800,
                lng=83.3500,
                services=["Property Tax", "Driving License"]
            )
        ]
