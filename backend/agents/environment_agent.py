import hashlib
from typing import List, Dict
from pydantic import BaseModel
from datetime import datetime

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
    def get_latest_stats(self, area_id: str, area_name: str = "") -> EnvironmentalMetric:
        today_str = datetime.now().strftime("%Y-%m-%d")
        seed_str = f"env_{area_id}_{today_str}"
        h = int(hashlib.md5(seed_str.encode()).hexdigest(), 16)
        
        name_lower = area_name.lower()
        is_industrial = "gajuwaka" in name_lower or "autonagar" in name_lower or "steel plant" in name_lower
        is_coastal = "beach" in name_lower or "bheemunipatnam" in name_lower or "rushikonda" in name_lower
        
        # Base AQI
        base_aqi = 140 if is_industrial else (40 if is_coastal else 80)
        aqi_variance = (h % 50) - 25 # +/- 25
        aqi = max(10, base_aqi + aqi_variance)
        
        status = "Good"
        if aqi > 150: status = "Poor"
        elif aqi > 100: status = "Moderate"
        elif aqi > 50: status = "Satisfactory"
        
        return EnvironmentalMetric(
            area_id=area_id,
            aqi=aqi,
            aqi_status=status,
            wind_speed_kmh=round(10 + (h % 150) / 10, 1),
            humidity_pct=60 + (h % 30),
            temp_c=round(25 + (h % 100) / 10, 1)
        )

class MobilityAgent:
    def get_traffic_status(self, area_id: str) -> TrafficSnapshot:
        # Changes every hour
        hour_str = datetime.now().strftime("%Y-%m-%d-%H")
        seed_str = f"traffic_{area_id}_{hour_str}"
        h = int(hashlib.md5(seed_str.encode()).hexdigest(), 16)
        
        # Peak hours (9-11 AM, 5-8 PM)
        hour = datetime.now().hour
        is_peak = (9 <= hour <= 11) or (17 <= hour <= 20)
        
        base_congestion = 60 if is_peak else 20
        congestion = base_congestion + (h % 30)
        
        status = "Smooth"
        if congestion > 70: status = "Jammed"
        elif congestion > 40: status = "Slow"
        
        return TrafficSnapshot(
            area_id=area_id,
            congestion_index=congestion,
            status=status,
            incidents_count=(h % 3) if congestion > 50 else 0
        )

