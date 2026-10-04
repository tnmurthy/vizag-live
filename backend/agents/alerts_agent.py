import json
from typing import List, Dict
from pydantic import BaseModel
from supabase import create_client

from core.config import settings

class AreaAlert(BaseModel):
    id: str
    type: str
    severity: str
    title: str
    message: str
    is_active: bool

class AlertsAgent:
    def __init__(self):
        # The client is created on first use, not here: api/v2/civic.py builds
        # this agent at import time, so connecting in __init__ meant the whole
        # API failed to import whenever the key was missing or a placeholder.
        self._sb = None

    @property
    def sb(self):
        if self._sb is None:
            self._sb = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
        return self._sb

    def broadcast_push(self, area_id: str, title: str, message: str):
        from pywebpush import webpush, WebPushException

        print(f"📡 Broadcasting Push Alert to Area: {area_id}...")

        # 1. Fetch all subscriptions for this area
        subscriptions = self.sb.table("push_subscriptions").select("subscription_json").eq("area_id", area_id).execute()

        if not subscriptions.data:
            print("  - No active subscriptions found for this area.")
            return

        # 2. Trigger Web Push
        private_key = settings.VAPID_PRIVATE_KEY
        email = settings.VAPID_EMAIL
        
        for sub in subscriptions.data:
            try:
                webpush(
                    subscription_info=sub['subscription_json'],
                    data=json.dumps({"title": title, "message": message}),
                    vapid_private_key=private_key,
                    vapid_claims={"sub": f"mailto:{email}"}
                )
                print(f"  ✅ Push triggered successfully.")
            except WebPushException as ex:
                print(f"  ❌ Push failed for a token: {ex}")
        
        print(f"🚀 Broadcast attempt complete for {len(subscriptions.data)} citizens.")

    def get_active_alerts(self, area_id: str) -> List[AreaAlert]:
        """
        Active alerts for an area.

        Returns nothing until a real source is wired in. This used to return a
        hard-coded critical "Heavy Rain Warning: Flash flood risk in Gajuwaka
        Ward 65" and a water-delay notice as live alerts, for every area, every
        day (docs/DATA_STANDARDS.md, rules 1 and 4).

        Follow-up: read from public.alerts once its live schema is confirmed;
        the migrations define it with title/severity/location/description
        columns, which do not match AreaAlert's fields.
        """
        return []
