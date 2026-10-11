/**
 * Astronomical Panchang Calculator for Visakhapatnam, Andhra Pradesh.
 * Coordinates: 17.6868° N, 83.2185° E (Elevation: 45m).
 *
 * Implements standard Meeus & NOAA ephemeris algorithms:
 * - Lahiri Ayanamsa for sidereal Nirayana alignment
 * - High-precision Sun & Moon ecliptic longitudes
 * - Tithi, Paksha, Nakshatra, Yoga, Karana
 * - Sunrise, Sunset, Solar Noon, Moonrise
 * - Rahu Kalam, Yamagandam, Gulika Kalam, Abhijit Muhurta
 */

export interface PanchangResult {
  date: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  rahu_kalam: string;
  gulika_kalam: string;
  yamagandam: string;
  abhijit_muhurta: string;
  festivals: string[];
}

export const VIZAG = {
  lat: 17.6868,
  lon: 83.2185,
  elevation: 45,
};

const IST_OFFSET_MINUTES = 330;

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi',
];

const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni',
  'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha',
  'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha',
  'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
];

const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana',
  'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi',
  'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata',
  'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha',
  'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];

// Octants of daytime by weekday (0 = Sunday, 1 = Monday, ... 6 = Saturday)
const RAHU_OCTANTS = [8, 2, 7, 5, 6, 4, 3];
const YAMA_OCTANTS = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_OCTANTS = [7, 6, 5, 4, 3, 2, 1];

function mod360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function rad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function deg(radians: number): number {
  return (radians * 180) / Math.PI;
}

function getJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/** Lahiri Ayanamsa in degrees */
export function getLahiriAyanamsa(jd: number): number {
  const d = jd - 2451545.0;
  return 23.853 + 0.013969 * (d / 365.25);
}

/** High precision Sun geocentric ecliptic longitude in degrees */
export function getSunLongitude(jd: number): number {
  const d = jd - 2451545.0;
  const T = d / 36525.0;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = rad(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C =
    (1.914602 - 0.004817 * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  return mod360(L0 + C);
}

/** Truncated Meeus / ELP Moon geocentric ecliptic longitude in degrees */
export function getMoonLongitude(jd: number): number {
  const d = jd - 2451545.0;
  const T = d / 36525.0;

  const L_moon = 218.3164477 + 481267.88123421 * T;
  const M_moon = rad(134.9633964 + 477198.8675055 * T);
  const M_sun = rad(357.5291092 + 35999.0502909 * T);
  const D = rad(297.8501921 + 445267.1114034 * T);
  const F = rad(93.272095 + 483202.0175233 * T);

  const periodic =
    6.288774 * Math.sin(M_moon) +
    1.274027 * Math.sin(2 * D - M_moon) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * M_moon) -
    0.185116 * Math.sin(M_sun) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * M_moon) +
    0.057066 * Math.sin(2 * D - M_sun - M_moon) +
    0.053322 * Math.sin(2 * D + M_moon) +
    0.045758 * Math.sin(2 * D - M_sun) -
    0.040923 * Math.sin(M_sun - M_moon) -
    0.03472 * Math.sin(D) -
    0.030383 * Math.sin(M_sun + M_moon);

  return mod360(L_moon + periodic);
}

/** Formats minutes from midnight into 12-hour "hh:mm AM/PM" string */
export function formatMinutesToTime(minutes: number): string {
  const norm = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const m = Math.floor(norm % 60);
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

/** NOAA Solar calculation for sunrise and sunset */
export function calculateSunTimes(
  date: Date,
  lat: number = VIZAG.lat,
  lon: number = VIZAG.lon
): { sunriseMinutes: number; sunsetMinutes: number; noonMinutes: number } {
  const istDate = new Date(date.getTime() + IST_OFFSET_MINUTES * 60000);
  const y = istDate.getUTCFullYear();
  const m = istDate.getUTCMonth();
  const d = istDate.getUTCDate();

  // Noon JD for that calendar day
  const noonDate = new Date(Date.UTC(y, m, d, 12, 0, 0) - IST_OFFSET_MINUTES * 60000);
  const jd = getJulianDay(noonDate);
  const T = (jd - 2451545.0) / 36525.0;

  const L0 = mod360(280.46646 + 36000.76983 * T);
  const M = rad(357.52911 + 35999.05029 * T);
  const e = 0.016708634 - 0.000042037 * T;
  const C =
    (1.914602 - 0.004817 * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  const trueLon = L0 + C;
  const appLon = rad(trueLon - 0.00569 - 0.00478 * Math.sin(rad(125.04 - 1934.136 * T)));

  const obliq = rad(23.439291 - 0.0130042 * T);
  const sinDec = Math.sin(obliq) * Math.sin(appLon);
  const dec = Math.asin(sinDec);

  const varY = Math.tan(obliq / 2) * Math.tan(obliq / 2);
  const eqTimeMinutes =
    4 *
    deg(
      varY * Math.sin(2 * rad(L0)) -
        2 * e * Math.sin(M) +
        4 * e * varY * Math.sin(M) * Math.cos(2 * rad(L0)) -
        0.5 * varY * varY * Math.sin(4 * rad(L0)) -
        1.25 * e * e * Math.sin(2 * M)
    );

  const noonMinutes = 720 - 4 * lon - eqTimeMinutes + IST_OFFSET_MINUTES;

  // Zenith 90° 50' = 90.833°
  const cosZenith = Math.cos(rad(90.833));
  const cosH = (cosZenith - Math.sin(rad(lat)) * Math.sin(dec)) / (Math.cos(rad(lat)) * Math.cos(dec));

  const clampedCosH = Math.max(-1, Math.min(1, cosH));
  const hourAngleMinutes = deg(Math.acos(clampedCosH)) * 4;

  return {
    sunriseMinutes: noonMinutes - hourAngleMinutes,
    sunsetMinutes: noonMinutes + hourAngleMinutes,
    noonMinutes,
  };
}

/** Formats octant range */
function formatOctant(sunriseMin: number, sunsetMin: number, octant: number): string {
  const duration = sunsetMin - sunriseMin;
  const step = duration / 8;
  const start = sunriseMin + (octant - 1) * step;
  const end = start + step;
  return `${formatMinutesToTime(start)} - ${formatMinutesToTime(end)}`;
}

/**
 * Main export: Compute daily Panchang for Visakhapatnam
 */
export function computePanchang(now: Date = new Date()): PanchangResult {
  const istDate = new Date(now.getTime() + IST_OFFSET_MINUTES * 60000);
  const y = istDate.getUTCFullYear();
  const m = istDate.getUTCMonth();
  const d = istDate.getUTCDate();
  const weekday = istDate.getUTCDay();

  // Evaluate at local sunrise for that day
  const sunTimes = calculateSunTimes(now, VIZAG.lat, VIZAG.lon);
  const sunriseDate = new Date(
    Date.UTC(y, m, d) - IST_OFFSET_MINUTES * 60000 + sunTimes.sunriseMinutes * 60000
  );
  const jd = getJulianDay(sunriseDate);

  const sunLon = getSunLongitude(jd);
  const moonLon = getMoonLongitude(jd);
  const ayanamsa = getLahiriAyanamsa(jd);

  // Tithi & Paksha
  const elong = mod360(moonLon - sunLon);
  const tithiIndex = Math.floor(elong / 12); // 0..29
  const paksha = tithiIndex < 15 ? 'Shukla' : 'Krishna';

  let tithiName: string;
  if (tithiIndex === 14) {
    tithiName = 'Purnima';
  } else if (tithiIndex === 29) {
    tithiName = 'Amavasya';
  } else {
    tithiName = TITHI_NAMES[tithiIndex % 15];
  }
  const fullTithi = `${paksha} ${tithiName}`;

  // Nakshatra (Sidereal Moon)
  const siderealMoon = mod360(moonLon - ayanamsa);
  const nakshatraIndex = Math.floor(siderealMoon / (360 / 27));
  const nakshatra = NAKSHATRAS[nakshatraIndex % 27];

  // Yoga
  const yogaLon = mod360(sunLon + moonLon - 2 * ayanamsa);
  const yogaIndex = Math.floor(yogaLon / (360 / 27));
  const yoga = YOGAS[yogaIndex % 27];

  // Karana
  const halfTithi = Math.floor(elong / 6); // 0..59
  let karana: string;
  if (halfTithi === 0) {
    karana = 'Kimstughna';
  } else if (halfTithi >= 57) {
    karana = ['Shakuni', 'Chatushpada', 'Naga'][halfTithi - 57];
  } else {
    karana = MOVABLE_KARANAS[(halfTithi - 1) % 7];
  }

  // Abhijit Muhurta (8th of 15 daytime muhurtas)
  const dayDuration = sunTimes.sunsetMinutes - sunTimes.sunriseMinutes;
  const muhurtaStep = dayDuration / 15;
  const abhijitStart = sunTimes.sunriseMinutes + 7 * muhurtaStep;
  const abhijitEnd = abhijitStart + muhurtaStep;
  const abhijit = `${formatMinutesToTime(abhijitStart)} - ${formatMinutesToTime(abhijitEnd)}`;

  // Octant timings
  const rahuKalam = formatOctant(sunTimes.sunriseMinutes, sunTimes.sunsetMinutes, RAHU_OCTANTS[weekday]);
  const yamaGandam = formatOctant(sunTimes.sunriseMinutes, sunTimes.sunsetMinutes, YAMA_OCTANTS[weekday]);
  const gulikaKalam = formatOctant(sunTimes.sunriseMinutes, sunTimes.sunsetMinutes, GULIKA_OCTANTS[weekday]);

  // Approximate Moonrise (lunar phase delay from sunrise)
  const moonriseMinutes = (sunTimes.sunriseMinutes + (elong / 360) * 1440) % 1440;

  const dateString = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  return {
    date: dateString,
    tithi: fullTithi,
    nakshatra,
    yoga,
    karana,
    sunrise: formatMinutesToTime(sunTimes.sunriseMinutes),
    sunset: formatMinutesToTime(sunTimes.sunsetMinutes),
    moonrise: formatMinutesToTime(moonriseMinutes),
    rahu_kalam: rahuKalam,
    gulika_kalam: gulikaKalam,
    yamagandam: yamaGandam,
    abhijit_muhurta: abhijit,
    festivals: [],
  };
}
