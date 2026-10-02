from typing import List, Dict, Optional
from pydantic import BaseModel

class HealthFacility(BaseModel):
    id: str
    name: str
    type: str
    address: str
    phone: str
    timings: str
    icu_beds_available: int
    general_beds_available: int
    blood_stock: Dict[str, int]

class HealthcareAgent:
    """
    Nearby health facilities, beds and blood stock.

    No live source is connected yet, so this returns no facilities. It used
    to invent facility names, addresses, phone numbers, bed counts and blood
    stock from an MD5 hash; an invented phone number can ring a real person,
    and invented blood stock can send someone to the wrong hospital
    (docs/DATA_STANDARDS.md, rules 1 and 4).
    """
    def get_nearby_facilities(self, area_id: str) -> List[HealthFacility]:
        return []
