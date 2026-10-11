import { describe, it, expect } from 'vitest';
import { computePanchang, calculateSunTimes, getLahiriAyanamsa } from '../../lib/panchang';

describe('Visakhapatnam Astronomical Panchang', () => {
  it('computes realistic sunrise and sunset for Visakhapatnam', () => {
    const panchang = computePanchang(new Date('2026-10-11T06:00:00Z'));
    expect(panchang.sunrise).toMatch(/\d{2}:\d{2} AM/);
    expect(panchang.sunset).toMatch(/\d{2}:\d{2} PM/);

    const times = calculateSunTimes(new Date('2026-10-11T06:00:00Z'));
    // Sunrise in Vizag in October is ~05:45 - 05:55 IST (345-355 minutes from midnight)
    expect(times.sunriseMinutes).toBeGreaterThan(330);
    expect(times.sunriseMinutes).toBeLessThan(375);
    // Sunset in Vizag in October is ~17:35 - 17:50 IST (1055-1070 minutes)
    expect(times.sunsetMinutes).toBeGreaterThan(1040);
    expect(times.sunsetMinutes).toBeLessThan(1085);
  });

  it('evaluates valid Tithi, Nakshatra, Yoga and Karana', () => {
    const panchang = computePanchang(new Date('2026-10-11T06:00:00Z'));
    expect(panchang.tithi).toMatch(/(Shukla|Krishna) \w+/);
    expect(panchang.nakshatra).toBeTruthy();
    expect(panchang.yoga).toBeTruthy();
    expect(panchang.karana).toBeTruthy();
  });

  it('calculates proper Rahu Kalam, Yamagandam, Gulika and Abhijit timings', () => {
    const panchang = computePanchang(new Date('2026-10-11T06:00:00Z'));
    expect(panchang.rahu_kalam).toMatch(/\d{2}:\d{2} (AM|PM) - \d{2}:\d{2} (AM|PM)/);
    expect(panchang.gulika_kalam).toMatch(/\d{2}:\d{2} (AM|PM) - \d{2}:\d{2} (AM|PM)/);
    expect(panchang.yamagandam).toMatch(/\d{2}:\d{2} (AM|PM) - \d{2}:\d{2} (AM|PM)/);
    expect(panchang.abhijit_muhurta).toMatch(/\d{2}:\d{2} (AM|PM) - \d{2}:\d{2} (AM|PM)/);
  });

  it('computes accurate Lahiri Ayanamsa for the modern epoch', () => {
    // Ayanamsa in 2026 is approx 24.21°
    const ayan = getLahiriAyanamsa(2451545.0 + 26 * 365.25);
    expect(ayan).toBeGreaterThan(24.0);
    expect(ayan).toBeLessThan(24.5);
  });
});
