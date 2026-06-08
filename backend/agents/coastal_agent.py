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
        # Simulated data for Vizag beaches
        return [
            BeachCondition(
                id="B-01",
                name="RK Beach",
                flag_color="Red",
                wave_height_m=2.5,
                current_tide="High Tide",
                next_high_tide="18:30",
                warning_message="Strong rip currents detected. No swimming allowed."
            ),
            BeachCondition(
                id="B-02",
                name="Rushikonda Beach",
                flag_color="Yellow",
                wave_height_m=1.2,
                current_tide="Ebbing",
                next_high_tide="18:45",
                warning_message="Swim only in designated areas with lifeguards present."
            ),
            BeachCondition(
                id="B-03",
                name="Yarada Beach",
                flag_color="Green",
                wave_height_m=0.8,
                current_tide="Low Tide",
                next_high_tide="19:00"
            )
        ]
