import hashlib
from typing import List, Dict, Optional
from pydantic import BaseModel
from datetime import datetime

class BeachCondition(BaseModel):
    id: str
    name: str
    flag_color: str # 'Green' (Safe), 'Yellow' (Caution), 'Red' (Danger)
    wave_height_m: float
    current_tide: str # 'High Tide', 'Low Tide', 'Ebbing', 'Flowing'
    next_high_tide: str
    warning_message: Optional[str] = None

class CoastalAgent:
    """
    Agent responsible for monitoring beach safety, rip currents, and tides in Vizag.
    """
    def get_beach_safety(self, area_id: str) -> List[BeachCondition]:
        today_str = datetime.now().strftime("%Y-%m-%d")
        hour_str = datetime.now().strftime("%H")
        seed_str = f"beach_{today_str}"
        h = int(hashlib.md5(seed_str.encode()).hexdigest(), 16)
        
        beaches = []
        names = ["RK Beach", "Rushikonda Beach", "Yarada Beach", "Bheemili Beach"]
        
        for i, name in enumerate(names):
            # Deterministic variance per beach
            b_hash = (h + i * 100)
            wave_h = round(0.5 + (b_hash % 20) / 10, 1)
            
            flag = "Green"
            warn = None
            if wave_h > 2.0:
                flag = "Red"
                warn = "Strong rip currents detected. No swimming allowed."
            elif wave_h > 1.2:
                flag = "Yellow"
                warn = "Swim only in designated areas with lifeguards present."
                
            tides = ["High Tide", "Ebbing", "Low Tide", "Flowing"]
            current_tide = tides[(b_hash + int(hour_str)) % 4]
            next_tide_hour = (int(hour_str) + 6) % 24
            
            beaches.append(BeachCondition(
                id=f"B-0{i+1}",
                name=name,
                flag_color=flag,
                wave_height_m=wave_h,
                current_tide=current_tide,
                next_high_tide=f"{next_tide_hour:02d}:00",
                warning_message=warn
            ))
            
        return beaches

