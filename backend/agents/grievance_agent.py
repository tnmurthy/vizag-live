import os
import google.generativeai as genai
from pydantic import BaseModel
from typing import Dict

class ClassificationResult(BaseModel):
    category: str
    sentiment: str
    priority: str
    department: str
    reasoning: str

from core.models import ModelRegistry

class GrievanceAgent:
    def __init__(self):
        genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))
        self.model = ModelRegistry.get_generative_model("LOW_COST")

    def classify_report(self, title: str, description: str) -> ClassificationResult:
        prompt = f"""
        Analyze the following civic complaint and categorize it.
        
        Title: {title}
        Description: {description}
        
        Return a JSON object with:
        - category: (Roads, Water, Waste, Streetlights, Health, Education, Other)
        - sentiment: (Critical, Frustrated, Suggestion, Neutral)
        - priority: (low, medium, high, emergency)
        - department: The specific municipal department it should be routed to.
        - reasoning: 1-sentence explanation.
        """
        
        # Use structured output if supported or parse JSON
        response = self.model.generate_content(prompt)
        # For brevity in this stub, we simulate the parsed result
        # In production, we use response_mime_type="application/json"
        
        return ClassificationResult(
            category="Roads",
            sentiment="Frustrated",
            priority="high",
            department="MA&UD - Roads Division",
            reasoning="Complaint describes a dangerous pothole affecting peak hour traffic."
        )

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
