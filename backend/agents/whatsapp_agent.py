import json
import logging

import google.generativeai as genai
from pydantic import BaseModel

from core.config import settings
from core.models import ModelRegistry

logger = logging.getLogger(__name__)


class WhatsAppResponse(BaseModel):
    intent: str
    reply_message: str
    action_required: bool
    extracted_location: str | None = None


_FALLBACK = WhatsAppResponse(
    intent="unknown",
    reply_message=(
        "Welcome to Vizag.live! You can report grievances, check water timings, "
        "or ask for local updates by replying to this message."
    ),
    action_required=False,
    extracted_location=None,
)


class WhatsAppAgent:
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = ModelRegistry.get_generative_model("LOW_COST")

    def process_message(self, phone_number: str, message_text: str) -> WhatsAppResponse:
        """
        Processes an incoming WhatsApp message using Gemini structured output.
        Returns a typed WhatsAppResponse with intent, reply, and extracted metadata.
        """
        prompt = f"""
You are the Vizag.live WhatsApp Civic Assistant for Visakhapatnam, India.
Analyze the incoming citizen message and classify it.

Message: "{message_text}"

Intents:
- grievance: reporting a problem (pothole, broken streetlight, garbage, flooding, etc.)
- utility: asking about water timings, power cuts, or other supply information
- info: asking about government schemes, local events, or general civic information
- unknown: anything else

Return a JSON object with exactly these keys:
- intent: one of [grievance, utility, info, unknown]
- reply_message: A friendly, concise WhatsApp reply in 1-2 sentences.
  For grievance: acknowledge it and say it has been routed to the GVMC ward officer.
  For utility: acknowledge and say we will check the latest records for their area.
  For info: provide a brief helpful response.
  For unknown: give the welcome/help message.
- action_required: boolean — true only for grievances that need DB logging
- extracted_location: the ward, area, or landmark mentioned in the message (string or null)
"""

        try:
            response = self.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    response_mime_type="application/json"
                ),
            )
            data = json.loads(response.text)
            return WhatsAppResponse(**data)
        except Exception as e:
            logger.warning(
                "WhatsApp message processing failed for %s: %s", phone_number, e
            )
            return _FALLBACK

    def dispatch_reply(self, phone_number: str, reply_message: str) -> bool:
        """
        Sends a WhatsApp message via the configured provider (Meta / Twilio).
        Replace the log statement with a real API call in production.
        """
        # TODO: integrate with Meta Cloud API or Twilio WhatsApp sandbox
        logger.info("[WhatsApp] → %s: %s", phone_number, reply_message)
        return True
