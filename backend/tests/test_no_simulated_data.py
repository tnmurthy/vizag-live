"""
Agents must not invent values (docs/DATA_STANDARDS.md, rule 1).

Each of these agents used to derive its output from an MD5 hash of the date
and area: beach flags and wave heights, hospital names, phone numbers and
blood stock, AQI, traffic congestion, and daily gold/fuel prices. Until a real
source is wired in, each returns nothing, and the pages say so.

These tests import the agents directly, so they need no Supabase credentials.
"""
import inspect

from agents import coastal_agent, environment_agent, healthcare_agent, rates_scraper
from agents.coastal_agent import CoastalAgent
from agents.environment_agent import EnvironmentAgent, MobilityAgent
from agents.healthcare_agent import HealthcareAgent
from agents.rates_scraper import RatesScraper


def test_beach_safety_returns_nothing_without_a_source():
    assert CoastalAgent().get_beach_safety("rk-beach") == []


def test_healthcare_returns_nothing_without_a_source():
    assert HealthcareAgent().get_nearby_facilities("gajuwaka") == []


def test_environment_returns_nothing_without_a_source():
    assert EnvironmentAgent().get_latest_stats("gajuwaka", "Gajuwaka") is None


def test_traffic_returns_nothing_without_a_source():
    assert MobilityAgent().get_traffic_status("gajuwaka") is None


def test_rates_scraper_writes_nothing():
    # Constructing it must not need Supabase, and running it must report
    # that zero rows were written.
    assert RatesScraper().scrape_and_update_rates() == 0


def test_results_do_not_vary_by_day_or_area():
    """The old outputs changed per date/area seed; 'nothing' must not."""
    agent = HealthcareAgent()
    assert agent.get_nearby_facilities("a") == agent.get_nearby_facilities("b") == []


def test_no_agent_derives_values_from_a_hash():
    for module in (coastal_agent, environment_agent, healthcare_agent, rates_scraper):
        source = inspect.getsource(module)
        assert "hashlib" not in source, module.__name__
        assert "md5" not in source, module.__name__


# VL-TL45: these agents returned fixed lists presented as live: bus arrivals
# with ETAs, tourist-spot crowd levels and waits, MeeSeva centres with invented
# phone numbers, job postings (one a "Govt of Vizag" post), a "simulated"
# budget, and the same panchang every day.
from agents.civic_pride_agent import BudgetAgent
from agents.jobs_agent import JobsAgent
from agents.mee_seva_agent import MeeSevaAgent
from agents.panchang_agent import PanchangAgent
from agents.tourism_agent import TourismAgent
from agents.transport_agent import TransportAgent


def test_transit_arrivals_return_nothing_without_a_source():
    assert TransportAgent().get_live_arrivals("gajuwaka", "bus") == []


def test_tourism_status_returns_nothing_without_a_source():
    assert TourismAgent().get_attractions_status("rk-beach") == []


def test_mee_seva_centres_return_nothing_without_a_source():
    assert MeeSevaAgent().get_nearby_centers("gajuwaka") == []


def test_jobs_return_nothing_without_a_source():
    assert JobsAgent().get_matched_jobs("gajuwaka", {}) == []


def test_budget_returns_nothing_without_a_source():
    assert BudgetAgent().get_budget_breakdown("gajuwaka") == []


def test_panchang_returns_nothing_without_a_computation():
    assert PanchangAgent().get_daily_panchang() is None
