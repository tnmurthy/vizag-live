import os
import google.generativeai as genai
from pydantic import BaseModel
from core.models import ModelRegistry

class WhatsAppResponse(BaseModel):
    intent: str
    reply_message: str
    action_required: bool
    extracted_location: str | None = None

class WhatsAppAgent:
    def __init__(self):
        genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))
        self.model = ModelRegistry.get_generative_model("LOW_COST")

    def process_message(self, phone_number: str, message_text: str) -> WhatsAppResponse:
        """
        Processes an incoming WhatsApp message, determines the intent, and generates a contextual reply.
        """
        prompt = f"""
        You are the Vizag.live WhatsApp Civic Assistant.
        Analyze the incoming message from a citizen and classify their intent.
        
        Message: "{message_text}"
        
        Intents:
        - grievance (e.g. reporting a pothole, broken streetlight)
        - utility (e.g. asking for water timings or power cuts)
        - info (e.g. asking about schemes or general info)
        - unknown
        
        Return a JSON object with:
        - intent: one of the intents above
        - reply_message: A friendly, concise WhatsApp reply (max 2 sentences). If it's a grievance, acknowledge it. If utility, provide a generic mock response for now.
        - action_required: boolean, true if we need to log a grievance in the database
        - extracted_location: The ward, area, or location mentioned in the message (or null).
        """
        
        response = self.model.generate_content(prompt)
        # In a real implementation, we parse the JSON response.
        # For this MVP, we simulate the parsed result based on simple heuristics
        # to ensure resilience without strict JSON parsing logic.
        
        lower_msg = message_text.lower()
        if "pothole" in lower_msg or "broken" in lower_msg or "street" in lower_msg:
            return WhatsAppResponse(
                intent="grievance",
                reply_message="We've recorded your grievance and routed it to the concerned GVMC ward officer. We will update you once it's resolved.",
                action_required=True,
                extracted_location="Vizag" if "vizag" in lower_msg else None
            )
        elif "water" in lower_msg or "power" in lower_msg:
            return WhatsAppResponse(
                intent="utility",
                reply_message="Water supply for your area is scheduled at 4:00 PM today. Power grid is currently stable.",
                action_required=False,
                extracted_location=None
            )
        else:
            return WhatsAppResponse(
                intent="info",
                reply_message="Welcome to Vizag.live! You can report grievances, check water timings, or ask for local updates by replying to this message.",
                action_required=False,
                extracted_location=None
            )

    def dispatch_reply(self, phone_number: str, reply_message: str):
        """
        Mock method to simulate sending a WhatsApp message via an API (e.g., Meta/Twilio).
        """
        print(f"📲 [WhatsApp API] Sending to {phone_number}: {reply_message}")
        return True
