import logging

import httpx
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from api.v2 import civic
from core.config import settings

try:
    # Only exposed under a private module path in supabase 2.x; guarded so a
    # future release that moves it doesn't break app startup.
    from supabase._sync.client import SupabaseException
except ImportError:  # pragma: no cover
    SupabaseException = None

logger = logging.getLogger(__name__)

app = FastAPI(title="Vizag.live Compute Engine", version="2.0.0")


# When the database (or another upstream) is unreachable or misconfigured,
# answer 503 instead of letting the exception escape as an unhandled 500.
# Matters in practice: a paused Supabase project otherwise breaks every
# database-backed endpoint with a stack trace.
def _service_unavailable(request: Request, exc: Exception) -> JSONResponse:
    logger.error("Upstream unavailable on %s %s: %s", request.method, request.url.path, exc)
    return JSONResponse(status_code=503, content={"detail": "Data service unavailable. Please try again later."})


app.add_exception_handler(httpx.TransportError, _service_unavailable)
if SupabaseException is not None:
    app.add_exception_handler(SupabaseException, _service_unavailable)

# Allow origins are configured via ALLOWED_ORIGINS env var (comma-separated).
# Defaults to localhost dev URLs only. Never use ["*"] in production — it breaks
# allow_credentials and exposes the service to cross-site abuse.
_origins = [o.strip() for o in settings.ALLOWED_ORIGINS.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Requested-With"],
)

app.include_router(civic.router, prefix="/api/v2/civic", tags=["Civic"])

@app.get("/")
async def root():
    return {"status": "online", "engine": "FastAPI 2.0"}


@app.get("/health")
async def health():
    """Lightweight liveness probe for Cloud Run / docker-compose healthcheck."""
    return {"status": "ok"}
