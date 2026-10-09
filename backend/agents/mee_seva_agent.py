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
        """No centre directory is connected, so this returns nothing. It used to
        return two centres with invented phone numbers (VL-TL45)."""
        return []

