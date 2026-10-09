import logging
from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from pydantic import BaseModel
from supabase import Client

from core.db import get_supabase_client
from agents.rag_agent import RAGAgent
from agents.schemes_agent import SchemesAgent, SchemeEligibility
from agents.alerts_agent import AlertsAgent, AreaAlert
from agents.transport_agent import TransportAgent, TransitArrival
from agents.jobs_agent import JobsAgent, JobPosting
from agents.news_agent import NewsAgent, ClassifiedNews
from agents.emergency_agent import EmergencyAgent, Contact
from agents.power_agent import PowerAgent, PowerAlert
from agents.water_agent import WaterAgent, WaterWindow
from agents.grievance_agent import GrievanceAgent, ClassificationResult
from agents.works_agent import WorksAgent, WorkProject
from agents.officials_agent import OfficialsAgent, Official
from agents.environment_agent import EnvironmentAgent, MobilityAgent, EnvironmentalMetric, TrafficSnapshot
from agents.civic_pride_agent import ODOPAgent, BudgetAgent, ODOPItem, BudgetItem
from agents.panchang_agent import PanchangAgent, PanchangSnapshot
from agents.healthcare_agent import HealthcareAgent, HealthFacility
from agents.mee_seva_agent import MeeSevaAgent, MeeSevaCenter
from agents.parity_agent import FeatureParityAgent, ParkInfo, RationShop, AgriAdvisory
from agents.tourism_agent import TourismAgent, AttractionStatus
from agents.coastal_agent import CoastalAgent, BeachCondition
from agents.whatsapp_agent import WhatsAppAgent

logger = logging.getLogger(__name__)

router = APIRouter()

# ---------------------------------------------------------------------------
# Module-level agent singletons
# Agents are stateless (they hold only configuration / model references), so
# a single instance per process is safe and avoids the cost of re-initialising
# Gemini clients and Supabase connections on every request.
# ---------------------------------------------------------------------------
_alerts_agent = AlertsAgent()
_transport_agent = TransportAgent()
_jobs_agent = JobsAgent()
_emergency_agent = EmergencyAgent()
_power_agent = PowerAgent()
_water_agent = WaterAgent()
_grievance_agent = GrievanceAgent()
_environment_agent = EnvironmentAgent()
_mobility_agent = MobilityAgent()
_odop_agent = ODOPAgent()
_budget_agent = BudgetAgent()
_panchang_agent = PanchangAgent()
_healthcare_agent = HealthcareAgent()
_mee_seva_agent = MeeSevaAgent()
_parity_agent = FeatureParityAgent()
_tourism_agent = TourismAgent()
_coastal_agent = CoastalAgent()
_whatsapp_agent = WhatsAppAgent()

DEFAULT_CITY = "Visakhapatnam"
WHATSAPP_FALLBACK_AREA_ID = "d0000000-0000-0000-0000-000000000001"


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------
def _with_city_fallback(sb: Client, table: str, city: str, extra_filter=None, limit: int = 20):
    """
    Query `table` filtered by city. If the city has no rows, transparently
    fall back to DEFAULT_CITY. Keeps the fallback logic in one place.
    """
    def build_query(target_city: str):
        q = sb.table(table).select("*").eq("city", target_city).order("date", desc=True).limit(limit)
        if extra_filter:
            field, value = extra_filter
            q = q.eq(field, value)
        return q

    res = build_query(city).execute()
    if not res.data and city != DEFAULT_CITY:
        res = build_query(DEFAULT_CITY).execute()
    return res.data


# ---------------------------------------------------------------------------
# Request / Response Models
# ---------------------------------------------------------------------------
class QueryRequest(BaseModel):
    query: str
    area_id: Optional[str] = None

class ChatResponse(BaseModel):
    answer: str
    sources: List[dict]

class GrievanceRequest(BaseModel):
    title: str
    description: str
    area_id: str

class PushSubscriptionRequest(BaseModel):
    area_id: str
    subscription: dict

class WhatsAppWebhookRequest(BaseModel):
    phone_number: str
    message: str


# ---------------------------------------------------------------------------
# Parity
# ---------------------------------------------------------------------------
@router.get("/pulse/parity/parks", response_model=List[ParkInfo])
async def get_parks(area_id: str):
    return _parity_agent.get_nearby_parks(area_id)

@router.get("/pulse/parity/pds", response_model=List[RationShop])
async def get_pds(area_id: str):
    return _parity_agent.get_nearby_ration_shops(area_id)

@router.get("/pulse/parity/agri", response_model=List[AgriAdvisory])
async def get_agri():
    return _parity_agent.get_crop_advisories()

@router.get("/pulse/parity/shloka")
async def get_shloka():
    return _parity_agent.get_daily_shloka()


# ---------------------------------------------------------------------------
# Push notifications
# ---------------------------------------------------------------------------
@router.post("/push/subscribe")
async def save_push_subscription(
    request: PushSubscriptionRequest,
    sb: Client = Depends(get_supabase_client),
):
    payload = {"area_id": request.area_id, "subscription_json": request.subscription}
    res = sb.table("push_subscriptions").insert(payload).execute()
    return {"status": "success", "id": res.data[0]["id"]}


# ---------------------------------------------------------------------------
# Agent monitoring (/noc page)
# ---------------------------------------------------------------------------
@router.get("/monitoring/status")
async def get_monitoring_status(sb: Client = Depends(get_supabase_client)):
    """Last recorded outcome of each ingestion agent (monitoring_tower.py)."""
    res = (
        sb.table("agent_monitoring")
        .select("agent_name,status,last_run,avg_latency_ms,last_items,last_error")
        .order("agent_name")
        .execute()
    )
    return res.data or []


# ---------------------------------------------------------------------------
# Alerts / Transport / Jobs
# ---------------------------------------------------------------------------
@router.get("/alerts/hyperlocal", response_model=List[AreaAlert])
async def get_hyperlocal_alerts(area_id: Optional[str] = None):
    return _alerts_agent.get_active_alerts(area_id)

@router.get("/transport/arrivals", response_model=List[TransitArrival])
async def get_transit_arrivals(area_id: str, type: str = "bus"):
    return _transport_agent.get_live_arrivals(area_id, type)

@router.get("/jobs/matched", response_model=List[JobPosting])
async def get_matched_jobs(area_id: str):
    return _jobs_agent.get_matched_jobs(area_id, {})


# ---------------------------------------------------------------------------
# News
# ---------------------------------------------------------------------------
@router.get("/news/feed", response_model=List[dict])
async def get_news_feed(
    area_id: Optional[str] = None,
    category: Optional[str] = None,
    min_score: int = 0,
    sb: Client = Depends(get_supabase_client),
):
    query = (
        sb.table("news")
        .select("*")
        .gte("ai_relevance_score", min_score)
        .order("published_at", desc=True)
        .limit(20)
    )
    if area_id and area_id != "all":
        query = query.eq("area_id", area_id)
    if category and category != "all":
        query = query.eq("category", category)
    return query.execute().data


# ---------------------------------------------------------------------------
# Tourism / Coastal
# ---------------------------------------------------------------------------
@router.get("/tourism/status", response_model=List[AttractionStatus])
async def get_tourism_status(area_id: str):
    return _tourism_agent.get_attractions_status(area_id)

@router.get("/coastal/safety", response_model=List[BeachCondition])
async def get_beach_safety(area_id: str):
    return _coastal_agent.get_beach_safety(area_id)


# ---------------------------------------------------------------------------
# Environment / Traffic
# ---------------------------------------------------------------------------
@router.get("/pulse/environment", response_model=Optional[EnvironmentalMetric])
async def get_environment_stats(area_id: str, area_name: str = ""):
    return _environment_agent.get_latest_stats(area_id, area_name)

@router.get("/pulse/traffic", response_model=Optional[TrafficSnapshot])
async def get_traffic_status(area_id: str):
    return _mobility_agent.get_traffic_status(area_id)


# ---------------------------------------------------------------------------
# Civic pride (ODOP / Budget / Panchang)
# ---------------------------------------------------------------------------
@router.get("/pulse/odop", response_model=Optional[ODOPItem])
async def get_district_odop(area_id: str):
    return _odop_agent.get_district_product(area_id)

@router.get("/pulse/panchang", response_model=Optional[PanchangSnapshot])
async def get_daily_panchang():
    return _panchang_agent.get_daily_panchang()

@router.get("/pulse/budget", response_model=List[BudgetItem])
async def get_budget_explainer(area_id: Optional[str] = None):
    return _budget_agent.get_budget_breakdown(area_id)


# ---------------------------------------------------------------------------
# Healthcare / Mee Seva
# ---------------------------------------------------------------------------
@router.get("/pulse/healthcare", response_model=List[HealthFacility])
async def get_nearby_healthcare(area_id: str):
    return _healthcare_agent.get_nearby_facilities(area_id)

@router.get("/pulse/mee-seva", response_model=List[MeeSevaCenter])
async def get_nearby_mee_seva(area_id: str):
    return _mee_seva_agent.get_nearby_centers(area_id)


# ---------------------------------------------------------------------------
# Market / Daily Rates  (use shared Supabase dependency + helper)
# ---------------------------------------------------------------------------
@router.get("/pulse/rates/market", response_model=List[dict])
async def get_market_rates(
    city: Optional[str] = None,
    market: Optional[str] = None,
    commodity: Optional[str] = None,
    limit: int = 50,
    sb: Client = Depends(get_supabase_client),
):
    """
    Return latest AGMARKNET mandi prices.
    Filters: city (default Visakhapatnam), market, commodity.
    Results ordered by date DESC then commodity ASC.
    """
    target_city = city or DEFAULT_CITY

    q = (
        sb.table("mandi_prices")
        .select("id,commodity,variety,market,city,min_price,max_price,modal_price,arrivals_tonnes,unit,date,source,last_updated")
        .eq("city", target_city)
        .order("date", desc=True)
        .order("commodity")
        .limit(limit)
    )
    if market:
        q = q.eq("market", market)
    if commodity:
        q = q.ilike("commodity", f"%{commodity}%")

    res = q.execute()

    # Transparent city fallback: if no rows for requested city, try DEFAULT_CITY
    if not res.data and target_city != DEFAULT_CITY:
        q2 = (
            sb.table("mandi_prices")
            .select("id,commodity,variety,market,city,min_price,max_price,modal_price,arrivals_tonnes,unit,date,source,last_updated")
            .eq("city", DEFAULT_CITY)
            .order("date", desc=True)
            .order("commodity")
            .limit(limit)
        )
        if market:
            q2 = q2.eq("market", market)
        if commodity:
            q2 = q2.ilike("commodity", f"%{commodity}%")
        res = q2.execute()

    return res.data or []


@router.get("/pulse/rates/daily")
async def get_daily_rates(
    city: str = DEFAULT_CITY,
    sb: Client = Depends(get_supabase_client),
):
    gold_data = _with_city_fallback(sb, "gold_rates", city, limit=1)
    fuel_data = _with_city_fallback(sb, "fuel_prices", city, limit=1)
    return {
        "gold": gold_data[0] if gold_data else None,
        "fuel": fuel_data[0] if fuel_data else None,
    }


# ---------------------------------------------------------------------------
# Emergency / Power / Water
# ---------------------------------------------------------------------------
@router.get("/sos/contacts", response_model=List[Contact])
async def get_emergency_contacts(area_id: str, category: Optional[str] = None):
    return _emergency_agent.get_contacts(area_id, category)

@router.get("/power/alerts", response_model=List[PowerAlert])
async def get_power_alerts(area_id: str):
    return _power_agent.get_active_alerts(area_id)

@router.get("/water/next", response_model=Optional[WaterWindow])
async def get_next_water(area_id: str):
    return _water_agent.get_next_window(area_id, [])


# ---------------------------------------------------------------------------
# Citizen Reports / Grievances
# ---------------------------------------------------------------------------
@router.get("/reports")
async def get_reports(
    area_id: Optional[str] = None,
    sb: Client = Depends(get_supabase_client),
):
    query = sb.table("citizen_reports").select("*").order("created_at", desc=True).limit(20)
    if area_id and area_id != "all":
        query = query.eq("area_id", area_id)
    return query.execute().data


@router.post("/report/submit")
async def submit_grievance(
    request: GrievanceRequest,
    sb: Client = Depends(get_supabase_client),
):
    classification = _grievance_agent.classify_report(request.title, request.description)
    payload = {
        "area_id": request.area_id,
        "title": request.title,
        "description": request.description,
        "category": classification.category,
        "sentiment": classification.sentiment,
        "priority": classification.priority,
        "department": classification.department,
        "ai_metadata": {"reasoning": classification.reasoning},
    }
    res = sb.table("citizen_reports").insert(payload).execute()
    if not res.data:
        raise HTTPException(status_code=500, detail="Failed to save report")
    return {"status": "received", "id": res.data[0]["id"], "classification": classification}


@router.post("/report/{report_id}/upvote")
async def upvote_grievance(
    report_id: str,
    sb: Client = Depends(get_supabase_client),
):
    res = sb.table("citizen_reports").select("upvote_count", "title", "department").eq("id", report_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Report not found")

    current_count = res.data[0].get("upvote_count") or 0
    new_count = current_count + 1
    sb.table("citizen_reports").update({"upvote_count": new_count}).eq("id", report_id).execute()

    if new_count == 50:
        report_title = res.data[0].get("title", "")
        department = res.data[0].get("department", "GVMC")
        try:
            escalation_payload = _grievance_agent.trigger_escalation(report_id, report_title, department)
            logger.warning("AUTO-ESCALATION TRIGGERED: %s", escalation_payload)
        except Exception as e:
            logger.error("Escalation failed for report %s: %s", report_id, e)

    return {"status": "success", "new_count": new_count}


# ---------------------------------------------------------------------------
# Officials
# ---------------------------------------------------------------------------
@router.get("/officials", response_model=List[Official])
async def get_officials(
    area_id: str,
    sb: Client = Depends(get_supabase_client),
):
    query = sb.table("officials").select("*")
    if area_id and area_id != "all":
        query = query.eq("area_id", area_id)
    return query.execute().data


# ---------------------------------------------------------------------------
# WhatsApp Webhook
# ---------------------------------------------------------------------------
@router.post("/whatsapp/webhook")
async def whatsapp_webhook(
    request: WhatsAppWebhookRequest,
    sb: Client = Depends(get_supabase_client),
):
    """Receive incoming WhatsApp messages (Twilio or Meta) and dispatch AI reply."""
    response = _whatsapp_agent.process_message(request.phone_number, request.message)

    if response.action_required:
        payload = {
            "area_id": WHATSAPP_FALLBACK_AREA_ID,
            "title": f"WhatsApp Report: {request.message[:30]}...",
            "description": request.message,
            "category": "Other",
            "sentiment": "Neutral",
            "priority": "medium",
            "department": "GVMC",
            "ai_metadata": {"source": "whatsapp"},
        }
        try:
            sb.table("citizen_reports").insert(payload).execute()
        except Exception as e:
            logger.error("Failed to log WhatsApp grievance: %s", e)

    _whatsapp_agent.dispatch_reply(request.phone_number, response.reply_message)
    return {"status": "success", "intent": response.intent, "reply": response.reply_message}


# ---------------------------------------------------------------------------
# Schools (UDISE+)
# ---------------------------------------------------------------------------
@router.get("/schools", response_model=List[dict])
async def get_schools(
    management: Optional[str] = None,    # govt | aided | private | central
    level: Optional[str] = None,         # primary | upper_primary | secondary | senior_secondary
    medium: Optional[str] = None,        # Telugu | English | Urdu | Hindi
    gender: Optional[str] = None,        # co_ed | boys | girls
    block: Optional[str] = None,         # mandal / block name
    search: Optional[str] = None,        # school name partial match
    limit: int = 60,
    offset: int = 0,
    sb: Client = Depends(get_supabase_client),
):
    """
    Return UDISE+ school records for Visakhapatnam.
    Supports management group, school level, medium, gender, block, and name search filters.
    """
    q = (
        sb.table("schools")
        .select(
            "id,udise_code,school_name,management,management_group,"
            "school_category,school_level,medium,gender_type,"
            "total_enrolment,total_teachers,pass_percentage,"
            "block_name,village,academic_year"
        )
        .eq("district", "Visakhapatnam")
        .order("school_name")
        .range(offset, offset + limit - 1)
    )

    if management:
        q = q.eq("management_group", management.lower())
    if level:
        q = q.eq("school_level", level.lower())
    if medium:
        q = q.ilike("medium", f"%{medium}%")
    if gender:
        q = q.eq("gender_type", gender.lower())
    if block:
        q = q.ilike("block_name", f"%{block}%")
    if search:
        q = q.ilike("school_name", f"%{search}%")

    return q.execute().data or []


@router.get("/schools/stats")
async def get_school_stats(
    sb: Client = Depends(get_supabase_client),
):
    """
    Aggregate statistics for Visakhapatnam schools:
    total count, counts by management group, total enrolled students,
    average teacher-student ratio.
    """
    res = (
        sb.table("schools")
        .select("management_group,total_enrolment,total_teachers,pass_percentage")
        .eq("district", "Visakhapatnam")
        .execute()
    )
    rows = res.data or []

    if not rows:
        return {
            "total_schools": 0,
            "govt_schools": 0,
            "private_schools": 0,
            "total_enrolled": 0,
            "avg_teachers_per_school": 0,
            "avg_pass_percentage": None,
        }

    total = len(rows)
    govt = sum(1 for r in rows if r.get("management_group") == "govt")
    aided = sum(1 for r in rows if r.get("management_group") == "aided")
    private = sum(1 for r in rows if r.get("management_group") == "private")
    total_enrolled = sum(r.get("total_enrolment") or 0 for r in rows)
    total_teachers = sum(r.get("total_teachers") or 0 for r in rows)
    pass_rows = [r["pass_percentage"] for r in rows if r.get("pass_percentage") is not None]

    return {
        "total_schools": total,
        "govt_schools": govt,
        "aided_schools": aided,
        "private_schools": private,
        "govt_percentage": round(govt / total * 100, 1) if total else 0,
        "total_enrolled": total_enrolled,
        "total_teachers": total_teachers,
        "avg_teachers_per_school": round(total_teachers / total, 1) if total else 0,
        "student_teacher_ratio": round(total_enrolled / total_teachers, 1) if total_teachers else None,
        "avg_pass_percentage": round(sum(pass_rows) / len(pass_rows), 1) if pass_rows else None,
    }
