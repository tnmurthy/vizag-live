import hashlib
from typing import List, Dict, Optional
from pydantic import BaseModel
from datetime import datetime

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
    def get_nearby_facilities(self, area_id: str) -> List[HealthFacility]:
        today_str = datetime.now().strftime("%Y-%m-%d-%H")
        seed_str = f"health_{area_id}_{today_str}"
        h = int(hashlib.md5(seed_str.encode()).hexdigest(), 16)
        
        facilities = []
        # Base facilities per area (simulated)
        names = [f"YSR UPHC {area_id.capitalize()}", f"District Hospital {area_id.capitalize()}"]
        
        blood_groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
        
        for i, name in enumerate(names):
            f_hash = h + i * 50
            
            blood_stock = {}
            for j, bg in enumerate(blood_groups):
                # Rare blood groups have less stock
                multiplier = 0.2 if '-' in bg else 1.0
                blood_stock[bg] = int((f_hash % (20 + j)) * multiplier)
            
            facilities.append(HealthFacility(
                id=f"H-{area_id}-{i}",
                name=name,
                type="Primary Health Centre" if i == 0 else "District Hospital",
                address=f"Main Road, {area_id.capitalize()}",
                phone=f"0891-{2000000 + (f_hash % 8000000)}",
                timings="24/7" if i == 1 else "09:00 AM - 04:00 PM",
                icu_beds_available=0 if i == 0 else (f_hash % 15),
                general_beds_available=(f_hash % 30) if i == 0 else (f_hash % 100),
                blood_stock=blood_stock
            ))
            
        return facilities

