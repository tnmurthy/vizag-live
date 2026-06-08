from typing import List, Dict
from pydantic import BaseModel
from datetime import datetime

class EnvironmentalMetric(BaseModel):
    area_id: str
    aqi: int
    aqi_status: str # Good, Moderate, Poor
    wind_speed_kmh: float
    humidity_pct: int
    temp_c: float

class TrafficSnapshot(BaseModel):
    area_id: str
    congestion_index: int # 0-100%
    status: str # Smooth, Slow, Jammed
    incidents_count: int

class EnvironmentAgent:
    def get_latest_stats(self, area_id: str, area_name: str = "") -> EnvironmentalMetric:
        # Simulated logic for Vizag industrial vs coastal zones
        is_industrial = "gajuwaka" in area_name.lower() or "autonagar" in area_name.lower()
        
        return EnvironmentalMetric(
            area_id=area_id,
            aqi=145 if is_industrial else 42,
            aqi_status="Poor" if is_industrial else "Good",
            wind_speed_kmh=18.5,
            humidity_pct=75, # Coastal humidity
            temp_c=30.4
        )

class MobilityAgent:
    def get_traffic_status(self, area_id: str) -> TrafficSnapshot:
        # Simulated logic for the stub
        # In real app, fetch from TomTom / Google Maps Traffic layer
        return TrafficSnapshot(
            area_id=area_id,
            congestion_index=28,
            status="Smooth",
            incidents_count=0
        )
