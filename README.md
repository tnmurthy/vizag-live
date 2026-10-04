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

**As it actually runs today (updated 2 Oct, later):** production builds again and `www.vizag.live` is live. But the Supabase project is **paused**, so pages that read the database get nothing, and the backend API has never been deployed, so pages that call it get nothing either. The ingestion workflow is still not committed and there are no repository or environment secrets. Pages without data now say so instead of showing invented values.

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
| `/coastal/safety` | `coastal_agent.py` | ✅ returns nothing until a source is connected (was simulated) |
| `/pulse/healthcare` | `healthcare_agent.py` | ✅ returns nothing until a source is connected (was simulated, incl. phone numbers) |
| `/pulse/environment`, `/pulse/traffic` | `environment_agent.py` | ✅ return null until a source is connected (AQI and traffic were both simulated) |
| tourism, transport, parity, panchang, jobs, power, water, … | various | not yet audited |

### Frontend

Next.js 15, App Router, **44 routes** in `frontend/app/`. Data comes from `lib/supabase.ts` (`NEXT_PUBLIC_SUPABASE_*`) and `NEXT_PUBLIC_BACKEND_URL`. Also configured: GTM, GA, AdSense, VAPID push.

### Deployment

| Piece | State |
|---|---|
| Vercel project | `vizag-live` (`prj_b8vqsz…`), Root Directory `frontend`, framework preset not set |
| Production | **READY** again since 2 Oct (`0f6cdfc`, then `9ac750f`); builds had failed from 4 Aug |
| Domains | `www.vizag.live` → **200** (live since 2 Oct) · `vishakhapatnamlive.*` → 308 to www · `vizag.live` apex → still the Hostinger parked page · `*.vercel.app` → Vercel login
| CI (`ci.yml`) | **passing** since 4 Oct (first green run): frontend lint + types, 33 backend tests, Docker build + Trivy |
| CD (`deploy.yml`) | rejected by GitHub before any job runs: it calls `ci.yml` as a reusable workflow, but `ci.yml` does not declare `workflow_call`. Also needs `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `GCP_SA_KEY`, `GCP_PROJECT_ID`, `GCP_REGION` (**none set**) |
| Database (Supabase `xgzxbenwlcmqtloajroi`) | **INACTIVE (paused)**: every database read fails |
| Ingestion (`pulse_ingestion.yml`) | **untracked**; needs `SUPABASE_*`, `GEMINI_API_KEY`, `AGMARKNET_API_KEY`, `UDISE_RESOURCE_ID` (**none set**) |

## Remediation Backlog

_Verified 2026-10-02. **P0** = blocks launch, or shows users invented safety or health information; **P1** = pipeline and quality; **P2** = cost and clarity; **P3** = hygiene._

**Update, 2 Oct (later):** VZ-02, VZ-03 and VZ-04 fixed and live; VZ-01 mostly fixed (`www` live, apex still parked). New: VZ-14 (database paused), VZ-15 (possible simulated rows in the rate tables), VZ-16 ("official" wording). The rules behind these fixes are in [docs/DATA_STANDARDS.md](docs/DATA_STANDARDS.md), shared with telangana-live.

### Where the issues live

```
frontend/
├── tsconfig.json                ✅ VZ-02 target ES2017; builds pass
├── app/page.tsx, CivicMap.tsx   ✅ VZ-02 second build error (two MapPoint types) fixed
├── app/beach-safety, hospitals  ✅ VZ-03 no hard-coded beaches or blood stock; donor button → e-RaktKosh
├── app/aqi, traffic, widgets    ✅ VZ-04 no default AQI, pollutants, potholes or closures
├── components/HeroPulseBar.tsx  ✅ VZ-04 homepage no longer shows a fixed 34°C / AQI 142
├── package.json / package-lock  ✅ VZ-06 lockfile in sync; eslint-config-next matches Next 15
└── .eslintrc.json               ✅ VZ-06 lint runs (0 errors, 11 advisory warnings)

backend/
├── main_ingestion.py            ⚠ VZ-05 never scheduled (workflow uncommitted)
├── agents/
│   ├── coastal_agent.py         ✅ VZ-03 returns nothing (was MD5-derived)
│   ├── healthcare_agent.py      ✅ VZ-03 returns nothing (was MD5-derived, incl. phone numbers)
│   ├── environment_agent.py     ✅ VZ-04 AQI and traffic return null (were MD5-derived)
│   ├── rates_scraper.py         ✅ VZ-04 writes nothing · ⚠ VZ-15 old simulated rows may remain
│   ├── mandi_, power_, tender_, rainfall_, schools_scraper.py
│   │                            ✅ return empty on failure, never fake data
│   └── tourism, transport, parity, panchang, jobs, …   ⚠ VZ-13 not audited
├── agents/gvmc_scraper.py       ⚠ VZ-17 writes an assumed 06:00 water schedule for every area
├── agents/alerts_agent.py       ✅ no longer returns a fake flood alert; lazy Supabase client
├── main.py                      ✅ database outage → 503, not an unhandled exception
└── tests/                       ✅ VZ-07 33/33 pass in CI

infrastructure/
├── DNS (Hostinger)              ◐ VZ-01 www live; apex vizag.live still parked
├── Supabase project            ⚠ VZ-14 paused (INACTIVE)
├── GitHub secrets               ⚠ VZ-05 / VZ-08 none set (repo or environment)
├── .github/workflows/
│   ├── pulse_ingestion.yml      ⚠ VZ-05 untracked
│   ├── ci.yml                   ✅ green since 4 Oct
│   └── deploy.yml               ⚠ VZ-08 invalid reusable-workflow call; no credentials
└── uncommitted local work       ⚠ VZ-09 workflow, Dockerfile, migration, 4 modified files
```

### For the Product Owner

| ID | Issue | Impact on users and the business | Priority | Needed from PO |
|---|---|---|---|---|
| VZ-01 | Apex `vizag.live` still parked at Hostinger | `www.vizag.live` is live (2 Oct); the bare domain still shows a parked page | ◐ Partly fixed | Point the apex at Vercel, or redirect it to `www`, in Hostinger DNS |
| VZ-02 | Production builds were failing since 4 Aug | Fixed 2 Oct; AGMARKNET and Schools pages now live | ✅ Fixed | — |
| VZ-03 | Beach safety, hospitals, phone numbers and blood stock were invented | Fixed 2 Oct: pages show "not available" until a real source exists | ✅ Fixed | Name real sources to bring the features back |
| VZ-04 | Prices, AQI, traffic, potholes and closures were invented | Fixed 2 Oct: same treatment; homepage weather bar uses real data only | ✅ Fixed | Same decision |
| VZ-14 | Database was paused | 4 Oct: moved to the `vizag` schema of the shared "Talia" Supabase project (free plan's two slots were full). Tables are empty until the scrapers run; pages stay empty until the backend is hosted (VZ-08) | ◐ Partly fixed | Schema live in Talia and the service key is set in GitHub; pages fill only once the backend is hosted (VZ-08) and ingestion runs (VZ-05) |
| VZ-05 | Data ingestion never runs | Even real sources stay empty | P0 | Secrets are set. Before enabling `pulse_ingestion.yml`: fix VZ-17 (invented water schedules), audit VZ-13, and run every 2 h to fit the free Actions minutes |
| VZ-06 | Frontend CI failed before testing anything | Fixed 4 Oct: lockfile, ESLint config and 11 lint errors | ✅ Fixed | — |
| VZ-07 | Backend tests could not start | Fixed 4 Oct: 33/33 pass; also removed a fake flood alert the tests were enforcing | ✅ Fixed | — |
| VZ-08 | CD pipeline cannot deploy | `deploy.yml` is rejected before running (invalid reusable-workflow call) and has no credentials; backend never deployed | P1 | Confirm Cloud Run as backend host; provide credentials |
| VZ-09 | Significant work exists only locally | Lost if the machine fails | ◐ Partly fixed | Analytics, news agent and GEMINI.md shipped 4 Oct (b7b6851). Still local: `pulse_ingestion.yml`, root `Dockerfile`, 3 screenshots, an obsolete migration |
| VZ-10 | README claims "100% Completion" | Misleads stakeholders | P2 | — |
| VZ-11 | Datadog synthetic tests failing since June | Alert noise | P2 | Keep Datadog or remove it |
| VZ-12 | Vercel framework preset unset | Fragile builds | P3 | — |
| VZ-13 | Remaining agents not audited for simulated data (README advertises a Metro arrival board; Vizag has no metro) | Unknown | P3 | — |
| VZ-15 | Simulated gold/fuel rows may still be in the database | Market-rates page would show old invented prices once the DB is back | P1 | Approve deleting rows written by the old simulator |
| VZ-16 | Site calls itself "official" and "Powered by AI + 45 Sources", but also says "Not an official government website" | Misleading; a trust and ad-policy risk | P2 | Choose the wording |
| VZ-17 | Water schedules are assumed, not sourced | `scrape_supply_timings` writes 06:00 / 60 min for any area as if scheduled | P1 | Name the real GVMC schedule source, or stop writing |
| VZ-18 | Tech & AI Pulse added (4 Oct) | `/tech-pulse`: digital safety, government & AI, jobs & skills for Vizag and AP, from sourced, dated news; shared generator with telangana.live | ✅ Live | Set the `TYPESAFE_API_KEY` secret so the scheduled run uses judgment, not the keyword fallback; add a header link in `app/layout.tsx` |

### For the Business Analyst

| ID | Layer | Files | Acceptance criteria | Effort |
|---|---|---|---|---|
| VZ-01 | Infra | Hostinger DNS | ◐ `www` returns 200 (done). Remaining: apex `vizag.live` returns 200 or 308 to `www` | S |
| VZ-02 | Frontend | `tsconfig.json`, `app/page.tsx`, `components/CivicMap.tsx` | ✅ Done: ES2017 target; one shared `MapPoint` type; `tsc` 0 errors; production READY | S |
| VZ-03 | Backend + Frontend | `coastal_agent.py`, `healthcare_agent.py`; `app/beach-safety`, `app/hospitals`, Beach/Healthcare widgets | ✅ Done: agents return nothing; pages use `DataUnavailable`; 7 backend tests | M |
| VZ-04 | Backend + Frontend | `rates_scraper.py`, `environment_agent.py`; `app/aqi`, `app/traffic`, `HeroPulseBar`, AQI/LivePulse widgets | ✅ Done: same; `rates_scraper` writes nothing | M |
| VZ-14 | Infra + Backend | `supabase/migrations/20261004_vizag_schema.sql`, `core/db.py` | ✅ Schema created, RLS on, no public grants; all clients bound to `SUPABASE_SCHEMA`. Pending: exposed schema, backend hosting with the service key | M |
| VZ-05 | Infra | `.github/workflows/pulse_ingestion.yml`, secrets | Workflow committed; a scheduled run succeeds; Supabase rows updated within 30 min | S |
| VZ-06 | Frontend | `package.json`, `package-lock.json`, 7 TSX files | ✅ Done: `npm ci`, `npm run lint`, `tsc --noEmit` pass in CI | S |
| VZ-07 | Backend | `agents/alerts_agent.py`, `main.py`, `tests/` | ✅ Done: 33 tests collected and passing with CI placeholder env; DB outage → 503 | S–M |
| VZ-08 | Infra | `deploy.yml`, `ci.yml`, secrets | `ci.yml` declares `workflow_call` (or deploy stops reusing it); secrets set; deploy job green; backend `/health` reachable | M |
| VZ-09 | All | see "uncommitted local work" | Each item committed or discarded deliberately | S |
| VZ-10 | Docs | `README.md` | Feature list marks live, simulated and not-yet-live | S |
| VZ-11 | Infra | Datadog synthetics | Passing or removed | S |
| VZ-12 | Infra | Vercel project settings | Framework preset `nextjs` | S |
| VZ-13 | Backend | remaining agents | Each documented as real or simulated; simulated ones handled as in VZ-03 | M |
| VZ-15 | Data | `gold_rates`, `fuel_prices` tables | No rows remain that the old `RatesScraper` simulation wrote (check after VZ-14) | S |
| VZ-16 | Frontend | `app/layout.tsx` metadata, footer component | Copy makes no "official" or source-count claim the site cannot back | S |
| VZ-17 | Backend | `agents/gvmc_scraper.py` | No schedule written unless parsed from a real source | S |

Effort: **S** under half a day · **M** one to two days · **L** more than two days.
