from datetime import datetime, timezone
from agents.panchang_agent import PanchangAgent

def test_panchang_agent_daily_calculation():
    agent = PanchangAgent()
    dt = datetime(2026, 10, 11, 6, 0, 0, tzinfo=timezone.utc)
    res = agent.get_daily_panchang(dt)

    assert res is not None
    assert "Shukla" in res.tithi or "Krishna" in res.tithi
    assert len(res.nakshatra) > 0
    assert "AM" in res.sunrise
    assert "PM" in res.sunset
    assert "-" in res.rahu_kaalam
    assert "-" in res.yamagandam
