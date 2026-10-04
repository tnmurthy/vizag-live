import logging
from datetime import datetime, timezone
from typing import Optional

from supabase import Client
from core.db import create_client

from core.config import settings

logger = logging.getLogger(__name__)


class MonitoringTower:
    """
    Records the real outcome of every agent run in `agent_monitoring`:
    healthy or failing, how long it took, and the last error.

    It used to write fixed values ("healthy", accuracy 98, confidence 95)
    from an audit that never ran, and main_ingestion.py called a
    log_agent_run method that did not exist, so every ingestion cycle crashed
    after its first agent.
    """

    def __init__(self):
        self.sb: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)

    def log_agent_run(
        self, agent_name: str, outcome: str, duration_seconds: float,
        error: Optional[str] = None, items: Optional[int] = None,
    ) -> None:
        """Record one run. Never raises: monitoring must not stop ingestion.

        healthy: stored data; no_data: ran but its source gave nothing;
        failing: raised. Scrapers swallow source errors, so "did not crash"
        alone would call a 404ing source healthy.
        """
        succeeded = outcome == "success"
        if not succeeded:
            status = "failing"
        elif items == 0:
            status = "no_data"
        else:
            status = "healthy"
        row = {
            "agent_name": agent_name,
            "status": status,
            "last_items": items,
            "avg_latency_ms": int(round(duration_seconds * 1000)) if succeeded else None,
            "last_error": None if succeeded else (error or "unknown error")[:500],
            "last_run": datetime.now(timezone.utc).isoformat(),
        }
        if succeeded:
            row["last_heartbeat"] = row["last_run"]
        try:
            self.sb.table("agent_monitoring").upsert(row, on_conflict="agent_name").execute()
        except Exception as e:
            logger.error("MonitoringTower: could not record run of %s: %s", agent_name, e)

    def heart_beat(self, agent_name: str, latency: int) -> None:
        """Log a successful run from an agent that reports its own latency."""
        self.log_agent_run(agent_name, "success", latency)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    MonitoringTower().log_agent_run("Manual_Check", "success", 0.1)
