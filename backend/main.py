from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.v2 import civic
from core.config import settings

app = FastAPI(title="Vizag.live Compute Engine", version="2.0.0")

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
