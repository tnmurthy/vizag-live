import json
import logging

import google.generativeai as genai
from pydantic import BaseModel

from core.config import settings
from core.models import ModelRegistry

logger = logging.getLogger(__name__)


class ClassificationResult(BaseModel):
    category: str
    sentiment: str
    priority: str
    department: str
    reasoning: str


_FALLBACK = ClassificationResult(
    category="Other",
    sentiment="Neutral",
    priority="medium",
    department="GVMC",
    reasoning="AI classification unavailable; routed to general queue.",
)


class GrievanceAgent:
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = ModelRegistry.get_generative_model("LOW_COST")

    def classify_report(self, title: str, description: str) -> ClassificationResult:
        prompt = (
            "Analyze the following civic complaint and categorize it.\n\n"
            f"Title: {title}\n"
            f"Description: {description}\n\n"
            "Return a JSON object with ONLY these keys:\n"
            "- category: one of [Roads, Water, Waste, Streetlights, Health, Education, Other]\n"
            "- sentiment: one of [Critical, Frustrated, Suggestion, Neutral]\n"
            "- priority: one of [low, medium, high, emergency]\n"
            "- department: the specific municipal department to route this to\n"
            "- reasoning: 1-sentence explanation"
        )

        try:
            response = self.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    response_mime_type="application/json"
                ),
            )
            data = json.loads(response.text)
            return ClassificationResult(**data)
        except Exception as e:
            logger.warning("classify_report failed for '%s': %s", title, e)
            return _FALLBACK

    def trigger_escalation(self, report_id: str, title: str, department: str) -> dict:
        """
        Formats a high-impact escalation payload (e.g. for Twitter/X) tagging officials.
        In a production scenario, this would interface with the X API.
        """
        prompt = f"""
        Draft a professional but urgent Tweet (max 280 chars) to escalate a civic grievance 
        that has reached 50 upvotes from verified citizens.
        
        Grievance: {title}
        Responsible Department: {department}
        Report ID: {report_id}
        
        Include relevant hashtags (e.g., #Vizag, #GVMC) and tag @GVMC_OFFICIAL.
        Keep it respectful but demand accountability.
        """
        
        response = self.model.generate_content(prompt)
        tweet_text = response.text.strip()
        
        # In a real scenario, we would use an X API client here to post the tweet.
        # For now, we return the structured payload that would be sent.
        return {
            "platform": "twitter",
            "target_handles": ["@GVMC_OFFICIAL"],
            "content": tweet_text,
            "report_id": report_id,
            "status": "queued_for_dispatch"
        }
