from typing import List, Dict, Optional
from pydantic import BaseModel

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
    Beach safety for Vizag: flags, wave heights and tides.

    No live source is connected yet, so this returns no beaches. It used to
    derive flags and wave heights from an MD5 hash of the date, which could
    show a beach as safe ("Green") on any day. Swim-safety information must
    come from an authoritative ocean-state source (e.g. INCOIS) or not be
    shown at all (docs/DATA_STANDARDS.md, rule 4).
    """
    def get_beach_safety(self, area_id: str) -> List[BeachCondition]:
        return []
