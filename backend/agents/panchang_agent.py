import math
from datetime import datetime, timezone, timedelta
from typing import List, Optional
from pydantic import BaseModel

class PanchangSnapshot(BaseModel):
    tithi: str
    nakshatra: str
    rahu_kaalam: str
    yamagandam: str
    sunrise: str
    sunset: str
    festivals: List[str]

VIZAG_LAT = 17.6868
VIZAG_LON = 83.2185
IST = timezone(timedelta(hours=5, minutes=30))

TITHI_NAMES = [
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi',
]

NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
    'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni',
    'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha',
    'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha',
    'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
    'Uttara Bhadrapada', 'Revati',
]

RAHU_OCTANTS = [8, 2, 7, 5, 6, 4, 3]  # Sunday to Saturday
YAMA_OCTANTS = [5, 4, 3, 2, 1, 7, 6]

def _mod360(deg: float) -> float:
    return deg % 360.0

def _julian_day(dt: datetime) -> float:
    ts = dt.timestamp()
    return ts / 86400.0 + 2440587.5

def _lahiri_ayanamsa(jd: float) -> float:
    d = jd - 2451545.0
    return 23.853 + 0.013969 * (d / 365.25)

def _sun_longitude(jd: float) -> float:
    d = jd - 2451545.0
    T = d / 36525.0
    L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T
    M = math.radians(357.52911 + 35999.05029 * T - 0.0001537 * T * T)
    C = (1.914602 - 0.004817 * T) * math.sin(M) + (0.019993 - 0.000101 * T) * math.sin(2 * M) + 0.000289 * math.sin(3 * M)
    return _mod360(L0 + C)

def _moon_longitude(jd: float) -> float:
    d = jd - 2451545.0
    T = d / 36525.0
    L_moon = 218.3164477 + 481267.88123421 * T
    M_moon = math.radians(134.9633964 + 477198.8675055 * T)
    M_sun = math.radians(357.5291092 + 35999.0502909 * T)
    D = math.radians(297.8501921 + 445267.1114034 * T)
    F = math.radians(93.272095 + 483202.0175233 * T)

    periodic = (
        6.288774 * math.sin(M_moon)
        + 1.274027 * math.sin(2 * D - M_moon)
        + 0.658314 * math.sin(2 * D)
        + 0.213618 * math.sin(2 * M_moon)
        - 0.185116 * math.sin(M_sun)
        - 0.114332 * math.sin(2 * F)
        + 0.058793 * math.sin(2 * D - 2 * M_moon)
        + 0.057066 * math.sin(2 * D - M_sun - M_moon)
        + 0.053322 * math.sin(2 * D + M_moon)
        + 0.045758 * math.sin(2 * D - M_sun)
        - 0.040923 * math.sin(M_sun - M_moon)
        - 0.03472 * math.sin(D)
        - 0.030383 * math.sin(M_sun + M_moon)
    )
    return _mod360(L_moon + periodic)

def _format_time(minutes: float) -> str:
    norm = int(round(minutes)) % 1440
    h24 = norm // 60
    m = norm % 60
    period = "PM" if h24 >= 12 else "AM"
    h12 = 12 if h24 % 12 == 0 else h24 % 12
    return f"{h12:02d}:{m:02d} {period}"

def _sun_times(dt: datetime, lat: float = VIZAG_LAT, lon: float = VIZAG_LON) -> tuple[float, float]:
    ist_dt = dt.astimezone(IST)
    noon_dt = datetime(ist_dt.year, ist_dt.month, ist_dt.day, 12, 0, 0, tzinfo=IST)
    jd = _julian_day(noon_dt)
    T = (jd - 2451545.0) / 36525.0

    L0 = _mod360(280.46646 + 36000.76983 * T)
    M = math.radians(357.52911 + 35999.05029 * T)
    e = 0.016708634 - 0.000042037 * T
    C = (1.914602 - 0.004817 * T) * math.sin(M) + (0.019993 - 0.000101 * T) * math.sin(2 * M) + 0.000289 * math.sin(3 * M)
    true_lon = L0 + C
    app_lon = math.radians(true_lon - 0.00569 - 0.00478 * math.sin(math.radians(125.04 - 1934.136 * T)))

    obliq = math.radians(23.439291 - 0.0130042 * T)
    dec = math.asin(math.sin(obliq) * math.sin(app_lon))

    var_y = math.tan(obliq / 2.0) ** 2
    eq_time = 4.0 * math.degrees(
        var_y * math.sin(2 * math.radians(L0))
        - 2 * e * math.sin(M)
        + 4 * e * var_y * math.sin(M) * math.cos(2 * math.radians(L0))
        - 0.5 * var_y * var_y * math.sin(4 * math.radians(L0))
        - 1.25 * e * e * math.sin(2 * M)
    )

    noon_minutes = 720.0 - 4.0 * lon - eq_time + 330.0
    cos_zenith = math.cos(math.radians(90.833))
    cos_h = (cos_zenith - math.sin(math.radians(lat)) * math.sin(dec)) / (math.cos(math.radians(lat)) * math.cos(dec))
    clamped_cos_h = max(-1.0, min(1.0, cos_h))
    ha_minutes = math.degrees(math.acos(clamped_cos_h)) * 4.0

    return noon_minutes - ha_minutes, noon_minutes + ha_minutes

class PanchangAgent:
    """
    Spiritual & Almanac Agent for Telugu Panchangam in Visakhapatnam.
    Computes deterministic ephemeris matching NOAA/Meeus and Lahiri Ayanamsa.
    """
    def get_daily_panchang(self, dt: Optional[datetime] = None) -> Optional[PanchangSnapshot]:
        now = dt or datetime.now(timezone.utc)
        ist_now = now.astimezone(IST)
        weekday = (ist_now.weekday() + 1) % 7  # 0 = Sunday

        sunrise_min, sunset_min = _sun_times(now)
        sunrise_dt = datetime(ist_now.year, ist_now.month, ist_now.day, tzinfo=IST) + timedelta(minutes=sunrise_min)
        jd = _julian_day(sunrise_dt)

        sun_lon = _sun_longitude(jd)
        moon_lon = _moon_longitude(jd)
        ayanamsa = _lahiri_ayanamsa(jd)

        elong = _mod360(moon_lon - sun_lon)
        tithi_idx = int(elong // 12.0)
        paksha = "Shukla" if tithi_idx < 15 else "Krishna"
        if tithi_idx == 14:
            tithi_name = "Purnima"
        elif tithi_idx == 29:
            tithi_name = "Amavasya"
        else:
            tithi_name = TITHI_NAMES[tithi_idx % 15]

        sidereal_moon = _mod360(moon_lon - ayanamsa)
        nakshatra_idx = int(sidereal_moon // (360.0 / 27.0)) % 27
        nakshatra = NAKSHATRAS[nakshatra_idx]

        day_dur = sunset_min - sunrise_min
        step = day_dur / 8.0

        rahu_start = sunrise_min + (RAHU_OCTANTS[weekday] - 1) * step
        rahu_str = f"{_format_time(rahu_start)} - {_format_time(rahu_start + step)}"

        yama_start = sunrise_min + (YAMA_OCTANTS[weekday] - 1) * step
        yama_str = f"{_format_time(yama_start)} - {_format_time(yama_start + step)}"

        return PanchangSnapshot(
            tithi=f"{paksha} {tithi_name}",
            nakshatra=nakshatra,
            rahu_kaalam=rahu_str,
            yamagandam=yama_str,
            sunrise=_format_time(sunrise_min),
            sunset=_format_time(sunset_min),
            festivals=[],
        )
