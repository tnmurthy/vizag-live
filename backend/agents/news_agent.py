import json
import logging
from datetime import datetime, timezone
from typing import List, Dict

import feedparser
import google.generativeai as genai
from pydantic import BaseModel
from supabase import Client
from core.db import create_client

from core.config import settings
from core.models import ModelRegistry

logger = logging.getLogger(__name__)

# RSS sources focused on Visakhapatnam / Andhra Pradesh civic news
RSS_FEEDS: List[str] = [
    "https://www.thehindu.com/news/cities/Visakhapatnam/?service=rss",
    "https://www.newindianexpress.com/rss/states/andhra-pradesh.rss",
    "https://www.thehansindia.com/rss-feed/andhra-pradesh.xml",
    "https://timesofindia.indiatimes.com/rss/qsearch.cms?city=Visakhapatnam",
]

# Minimum relevance score to persist an article (skip generic national politics)
_MIN_RELEVANCE = 25


class ClassifiedNews(BaseModel):
    title: str
    summary: str
    category: str
    relevance_score: int
    sentiment: str
    is_civic: bool


_FALLBACK = ClassifiedNews(
    title="",
    summary="AI classification unavailable.",
    category="other",
    relevance_score=0,
    sentiment="neutral",
    is_civic=False,
)


class NewsAgent:
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = ModelRegistry.get_generative_model("LOW_COST")
        self.supabase: Client = create_client(
            settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
        )

    # ------------------------------------------------------------------
    # Classification
    # ------------------------------------------------------------------

    def classify_article(self, title: str, content: str, district: str) -> ClassifiedNews:
        prompt = (
            f"Analyze this news article for the district: {district}\n\n"
            f"Title: {title}\n"
            f"Content: {content}\n\n"
            "Return a JSON object with ONLY these keys:\n"
            "- summary: 1-sentence mobile summary. CRITICAL: prioritise ACTIONABLE info "
            "(e.g. 'Citizens should avoid...', 'Apply before [date]...', 'Expect delays...').\n"
            "- category: one of [civic, politics, crime, development, weather, other]\n"
            "- relevance_score: integer 0-100 (road closure=100, generic national politics=10)\n"
            "- sentiment: one of [positive, negative, neutral]\n"
            "- is_civic: boolean — true if it involves public services or local government"
        )

        try:
            response = self.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    response_mime_type="application/json"
                ),
            )
            data = json.loads(response.text)
            return ClassifiedNews(title=title, **data)
        except Exception as e:
            logger.warning("classify_article failed for '%s': %s", title, e)
            return _FALLBACK.model_copy(update={"title": title})

    # ------------------------------------------------------------------
    # Persistence
    # ------------------------------------------------------------------

    def _persist(self, entry: Dict, classified: ClassifiedNews, source_url: str) -> None:
        """Upsert a classified article into the news_articles table."""
        # Parse published date; fall back to now
        published_str = entry.get("published", "")
        try:
            from email.utils import parsedate_to_datetime
            published_at = parsedate_to_datetime(published_str).isoformat()
        except Exception:
            published_at = datetime.now(timezone.utc).isoformat()

        payload = {
            "title": classified.title,
            "summary": classified.summary,
            "category": classified.category,
            "sentiment": classified.sentiment,
            "relevance_score": classified.relevance_score,
            "is_civic": classified.is_civic,
            "source_url": entry.get("link", source_url),
            "published_at": published_at,
            "city": "Visakhapatnam",
        }

        try:
            self.supabase.table("news_articles").upsert(
                payload, on_conflict="source_url"
            ).execute()
        except Exception as e:
            logger.warning("Failed to persist article '%s': %s", classified.title, e)

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def aggregate_feed(self, area_id: str) -> List[Dict]:
        """Return the latest classified articles from the DB for the given area."""
        try:
            result = (
                self.supabase.table("news_articles")
                .select("*")
                .eq("city", "Visakhapatnam")
                .order("published_at", desc=True)
                .limit(20)
                .execute()
            )
            return result.data or []
        except Exception as e:
            logger.warning("aggregate_feed failed for area_id=%s: %s", area_id, e)
            return []

    def discover_news(self) -> None:
        """
        Scheduled ingestion job.
        Fetches from all RSS_FEEDS, classifies each article with Gemini,
        and persists high-relevance results to the news_articles table.
        """
        logger.info("Starting News Discovery Cycle — %d feeds", len(RSS_FEEDS))
        total_ingested = 0

        for feed_url in RSS_FEEDS:
            try:
                feed = feedparser.parse(feed_url)
                entries = feed.entries[:15]  # cap per source to limit Gemini calls
                logger.info("Feed %s → %d entries", feed_url, len(entries))

                for entry in entries:
                    title = entry.get("title", "").strip()
                    content = entry.get("summary", entry.get("description", "")).strip()

                    if not title:
                        continue

                    classified = self.classify_article(title, content, "Visakhapatnam")

                    # Skip low-relevance non-civic articles to keep DB clean
                    if not classified.is_civic and classified.relevance_score < _MIN_RELEVANCE:
                        logger.debug("Skipping low-relevance article: %s (score=%d)", title, classified.relevance_score)
                        continue

                    self._persist(entry, classified, feed_url)
                    total_ingested += 1

            except Exception as e:
                logger.error("Feed failed — %s: %s", feed_url, e)

        logger.info("News Discovery complete — %d articles ingested.", total_ingested)
