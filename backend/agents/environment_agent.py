from typing import List, Dict, Optional
from pydantic import BaseModel

class EnvironmentalMetric(BaseModel):
    area_id: str
    aqi: int
    aqi_status: str # Good, Moderate, Poor, Severe
    wind_speed_kmh: float
    humidity_pct: int
    temp_c: float

class TrafficSnapshot(BaseModel):
    area_id: str
    congestion_index: int # 0-100%
    status: str # Smooth, Slow, Jammed
    incidents_count: int

class EnvironmentAgent:
    """
    Air quality and weather for an area.

    No live source is connected yet, so this returns None. It used to compute
    AQI from an MD5 hash plus a guess about whether the area name sounded
    industrial or coastal (docs/DATA_STANDARDS.md, rule 1).
    """
    def get_latest_stats(self, area_id: str, area_name: str = "") -> Optional[EnvironmentalMetric]:
        return None


class MobilityAgent:
    """
    Traffic congestion for an area.

    No live source is connected yet, so this returns None. It used to derive
    congestion and incident counts from an MD5 hash and the hour of day
    (docs/DATA_STANDARDS.md, rule 1).
    """
    def get_traffic_status(self, area_id: str) -> Optional[TrafficSnapshot]:
        return None
