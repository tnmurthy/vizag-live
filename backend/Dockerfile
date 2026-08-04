# ---------------------------------------------------------------------------
# vizag.live Backend — FastAPI on GCP Cloud Run
# ---------------------------------------------------------------------------
# Build:  docker build -t vizag-backend ./backend
# Run:    docker run -p 8080:8080 --env-file .env vizag-backend
# ---------------------------------------------------------------------------

FROM python:3.12-slim AS base

# ── system deps ─────────────────────────────────────────────────────────────
RUN apt-get update && apt-get install -y --no-install-recommends \
        gcc \
        libxml2-dev \
        libxslt1-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ── install Python deps (cached layer) ──────────────────────────────────────
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ── copy source ─────────────────────────────────────────────────────────────
COPY . .

# ── non-root user (Cloud Run best practice) ─────────────────────────────────
RUN adduser --disabled-password --gecos "" appuser \
    && chown -R appuser /app
USER appuser

# ── runtime ─────────────────────────────────────────────────────────────────
# Cloud Run injects PORT; default 8080 for local docker runs.
ENV PORT=8080
EXPOSE 8080

# --workers 1: Cloud Run scales by container count, not threads.
# --timeout-keep-alive 75: matches Cloud Run's 75 s idle timeout.
CMD ["sh", "-c", \
     "uvicorn main:app --host 0.0.0.0 --port $PORT --workers 1 --timeout-keep-alive 75"]
