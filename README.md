# Vizag.live v2 (Next.js + FastAPI)

## Development Setup

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Frontend (Next.js 15)
```bash
cd frontend
npm install
npm run dev
```

### 3. Database (Supabase)
Run the migration in `supabase/migrations/20260606_v2_init.sql` via the Supabase SQL Editor.

## Features Implemented (100% Completion)

> **Status note (verified 2026-10-02):** these features exist in code, but the site is not publicly reachable, production builds have failed since 4 Aug, and several features serve simulated data. See [Remediation Backlog](#remediation-backlog).

- [x] **My Area Personalization**: persistent region selection and context.
- [x] **AI Assistant**: RAG pipeline with Gemini 1.5 Flash for civic Q&A.
- [x] **Schemes Finder**: Complex logic engine for benefit eligibility.
- [x] **Water Updates**: Dynamic supply scheduling and countdown timers.
- [x] **Power Outages**: Real-time grid alerts and ETA restoration board.
- [x] **SOS Directory**: Geo-aware emergency contacts and one-tap dialing.
- [x] **News Feed**: AI-classified regional updates with pulse scoring.
- [x] **Jobs board**: Matched career opportunities with salary indicators.
- [x] **Ward/Mandal Dashboard**: Aggregated command center for local citizens.
- [x] **Complaint Routing**: AI-driven grievance classification and tracking.
- [x] **Transport Layer**: Live arrival board for Metro and Bus services.
- [x] **Hyperlocal Alerts**: Geofenced broadcast system for official warnings.
- [x] **Public Works Tracker**: Milestone-based infrastructure transparency.
- [x] **District Dashboards**: Aggregated metrics for all 26 districts.

## System Context Map

_Verified against the repo, GitHub Actions, Vercel and DNS on 2026-10-02._

### How data reaches the site (as designed)

```
 SOURCES                 INGESTION                        STORE        SERVE                              SITE
 ───────                 ─────────                        ─────        ─────                              ────
 data.gov.in (mandi) ┐
 GVMC, power, news,  ├─► backend/main_ingestion.py ──────► Supabase ──┬─► Next.js frontend (Vercel) ────► vizag.live
 tenders, rainfall,  │   9 agents, every 30 min                       │   reads Supabase directly
 schools (UDISE) ────┘   (.github/workflows/pulse_ingestion.yml)      └─► FastAPI backend (Cloud Run)
                                                                          /api/v2/* ; some agents compute
                                                                          values per request (no Supabase)
```

**As it actually runs today:** the ingestion workflow is not committed, so it has never run on GitHub. There are no repository or environment secrets. The last successful production build is from 1 Aug. `vizag.live` is not attached to the Vercel project.

### Ingestion agents (`main_ingestion.py`)

| Agent | File | Data |
|---|---|---|
| GVMC | `agents/gvmc_scraper.py` | civic notices |
| Power | `agents/power_scraper.py` | outages; returns empty rather than fake |
| Mandi | `agents/mandi_scraper.py` | AGMARKNET crop prices via data.gov.in; returns empty rather than fake |
| Rates | `agents/rates_scraper.py` | ⚠ **simulated** daily gold and fuel prices (base ±1%) |
| News | `agents/news_agent.py` | regional news |
| Tenders | `agents/tender_scraper.py` | tenders; returns empty rather than fake |
| Rainfall | `agents/rainfall_scraper.py` | rainfall; returns empty rather than fake |
| Monitoring | `agents/monitoring_tower.py` | health of the run |
| Schools | `agents/schools_scraper.py` | UDISE schools; returns empty rather than fake |

### Per-request API agents (`api/v2/civic.py`)

| Endpoint | Agent | Data |
|---|---|---|
| `/coastal/safety` | `coastal_agent.py` | ⚠ **simulated** beach flags and wave heights |
| `/pulse/healthcare` | `healthcare_agent.py` | ⚠ **simulated** facilities and blood stock |
| `/pulse/environment`, `/pulse/traffic` | `environment_agent.py` | ⚠ **simulated** AQI (traffic not audited) |
| tourism, transport, parity, panchang, jobs, power, water, … | various | not yet audited |

### Frontend

Next.js 15, App Router, **44 routes** in `frontend/app/`. Data comes from `lib/supabase.ts` (`NEXT_PUBLIC_SUPABASE_*`) and `NEXT_PUBLIC_BACKEND_URL`. Also configured: GTM, GA, AdSense, VAPID push.

### Deployment

| Piece | State |
|---|---|
| Vercel project | `vizag-live` (`prj_b8vqsz…`), Root Directory `frontend`, framework preset not set |
| Production | last **READY** build `3c8af7c` (1 Aug); the two later builds **ERROR** |
| Domains | `vizag.live` → Hostinger parked page · `www.vizag.live` → Vercel `404 NOT_FOUND` (not attached) · `*.vercel.app` → Vercel login |
| CI (`ci.yml`) | failing: frontend lockfile out of sync; backend tests error on import |
| CD (`deploy.yml`) | gated on CI; needs `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `GCP_SA_KEY`, `GCP_PROJECT_ID`, `GCP_REGION` (**none set**) |
| Ingestion (`pulse_ingestion.yml`) | **untracked**; needs `SUPABASE_*`, `GEMINI_API_KEY`, `AGMARKNET_API_KEY`, `UDISE_RESOURCE_ID` (**none set**) |

## Remediation Backlog

_Verified 2026-10-02. **P0** = blocks launch, or shows users invented safety or health information; **P1** = pipeline and quality; **P2** = cost and clarity; **P3** = hygiene._

### Where the issues live

```
frontend/
├── tsconfig.json                ⚠ VZ-02 "target": "es5" breaks the production build
├── app/market-rates/page.tsx    ⚠ VZ-02 [...new Set()] at line 154 fails under es5
├── app/beach-safety, hospitals  ⚠ VZ-03 render simulated safety and health data
├── app/aqi, pollution, traffic  ⚠ VZ-04 render simulated AQI
├── package.json / package-lock  ⚠ VZ-06 lockfile out of sync → npm ci fails in CI
└── .eslintrc.json               ⚠ VZ-06 legacy config under ESLint 9 (circular-structure error)

backend/
├── main_ingestion.py            ⚠ VZ-05 never scheduled (workflow uncommitted)
├── agents/
│   ├── coastal_agent.py         ⚠ VZ-03 beach flags and waves from an MD5 hash
│   ├── healthcare_agent.py      ⚠ VZ-03 hospitals and blood stock from an MD5 hash
│   ├── environment_agent.py     ⚠ VZ-04 AQI from an MD5 hash
│   ├── rates_scraper.py         ⚠ VZ-04 gold and fuel prices simulated, written to Supabase
│   ├── mandi_, power_, tender_, rainfall_, schools_scraper.py
│   │                            ✅ return empty on failure, never fake data
│   └── tourism, transport, parity, panchang, jobs, …   ⚠ VZ-13 not audited
└── tests/test_health.py         ⚠ VZ-07 suite errors at import (Supabase client built on import)

infrastructure/
├── DNS (Hostinger)              ⚠ VZ-01 apex parked; www not attached to the Vercel project
├── GitHub secrets               ⚠ VZ-05 / VZ-08 none set (repo or environment)
├── .github/workflows/
│   ├── pulse_ingestion.yml      ⚠ VZ-05 untracked
│   ├── ci.yml                   ⚠ VZ-06 / VZ-07 failing
│   └── deploy.yml               ⚠ VZ-08 cannot authenticate
└── uncommitted local work       ⚠ VZ-09 workflow, Dockerfile, migration, 4 modified files
```

### For the Product Owner

| ID | Issue | Impact on users and the business | Priority | Needed from PO |
|---|---|---|---|---|
| VZ-01 | Site not reachable: apex parked at Hostinger, `www` not attached | No users, no indexing, no ad revenue | **P0** | Approve the DNS change; choose `vizag.live` or `www` as canonical |
| VZ-02 | Production builds failing since 4 Aug | AGMARKNET prices and Schools dashboard never shipped | **P0** | — |
| VZ-03 | Beach safety, hospitals and blood stock are invented | Someone could swim on a false "Green" flag or travel for blood that is not there | **P0** | For each feature: name a real source, or hide it until there is one |
| VZ-04 | Prices and AQI are invented | Wrong prices and air-quality readings presented as live | **P0** | Same decision |
| VZ-05 | Data ingestion never runs | Even real sources stay empty | **P0** | Approve adding the ingestion secrets |
| VZ-06 | Frontend CI fails before testing anything | Every change ships untested | P1 | — |
| VZ-07 | Backend tests cannot start | Same | P1 | — |
| VZ-08 | CD pipeline cannot deploy (no credentials) | Backend never deployed via CI | P1 | Confirm Cloud Run as backend host; provide credentials |
| VZ-09 | Significant work exists only locally | Lost if the machine fails | P1 | Confirm the work is meant to ship |
| VZ-10 | README claims "100% Completion" | Misleads stakeholders | P2 | — |
| VZ-11 | Datadog synthetic tests failing since June | Alert noise | P2 | Keep Datadog or remove it |
| VZ-12 | Vercel framework preset unset | Fragile builds | P3 | — |
| VZ-13 | Remaining agents not audited for simulated data (README advertises a Metro arrival board; Vizag has no metro) | Unknown | P3 | — |

### For the Business Analyst

| ID | Layer | Files | Acceptance criteria | Effort |
|---|---|---|---|---|
| VZ-01 | Infra | Hostinger DNS, Vercel domains | `https://vizag.live` and `https://www.vizag.live` return 200 from Vercel; one redirects to the other | S |
| VZ-02 | Frontend | `tsconfig.json`, `app/market-rates/page.tsx` | `target` ≥ `es2017`; Vercel production build READY | S |
| VZ-03 | Backend + Frontend | `coastal_agent.py`, `healthcare_agent.py`; `app/beach-safety`, `app/hospitals` | No value derived from a hash; each value has a source and a timestamp, or the page shows "not available" | M–L |
| VZ-04 | Backend + Frontend | `rates_scraper.py`, `environment_agent.py`; `app/aqi`, `app/pollution`, `app/traffic` | Same as VZ-03; `rates_scraper` writes nothing it did not fetch | M |
| VZ-05 | Infra | `.github/workflows/pulse_ingestion.yml`, secrets | Workflow committed; a scheduled run succeeds; Supabase rows updated within 30 min | S |
| VZ-06 | Frontend | `package-lock.json`, `.eslintrc.json` | `npm ci`, `npm run lint` and `tsc --noEmit` pass in CI | S |
| VZ-07 | Backend | `backend/tests/`, Supabase client creation | All 13 tests collected and run with placeholder env (client created lazily or mocked) | S–M |
| VZ-08 | Infra | `deploy.yml`, secrets | Deploy job green; backend `/health` reachable at `NEXT_PUBLIC_BACKEND_URL` | M |
| VZ-09 | All | see "uncommitted local work" | Each item committed or discarded deliberately | S |
| VZ-10 | Docs | `README.md` | Feature list marks live, simulated and not-yet-live | S |
| VZ-11 | Infra | Datadog synthetics | Passing or removed | S |
| VZ-12 | Infra | Vercel project settings | Framework preset `nextjs` | S |
| VZ-13 | Backend | remaining agents | Each documented as real or simulated; simulated ones handled as in VZ-03 | M |

Effort: **S** under half a day · **M** one to two days · **L** more than two days.
