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
Tables live in the `vizag` schema of the shared Supabase project "Talia".
Apply `supabase/migrations/20261004_vizag_schema.sql` there, and list `vizag`
under Dashboard → Integrations → Data API → Exposed schemas. Older migration
files are kept for history only.

## Features (status verified 2026-10-04)

The site deploys from `main` on Vercel. Its data pages read from the FastAPI
backend, which is not hosted yet (VZ-08), so pages that need it show "not
available" rather than sample data. See the [Remediation Backlog](#remediation-backlog).

| Feature | Status |
|---|---|
| My Area personalisation | Works (stored in the browser) |
| Tech & AI Pulse | Live: sourced, dated news, refreshed three times a day |
| AI Assistant (RAG, Gemini) | Built; needs the backend hosted |
| Schemes finder | Works (eligibility rules in the frontend) |
| SOS directory | Works |
| News feed | Built; fills once ingestion runs (VZ-05) |
| Mandi prices (AGMARKNET) | Built; fills once ingestion runs |
| Schools (UDISE+) | Built; fills once ingestion runs |
| Complaint routing | Built; needs the backend hosted |
| Power outages | Source pages gone (VZ-19); nothing shown |
| Water schedules | No published source (VZ-17); nothing shown |
| Tenders / public works | Source portal gone (VZ-19); nothing shown |
| Beach safety, hospitals, AQI, traffic | No real source yet; pages say so |
| Transport | Bus information only. Vizag has no metro |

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

## Pending Tasks

_Last reviewed 2026-10-09. Fixes are recorded in git history and on the public [/sources](https://www.vizag.live/sources) corrections log; the handover view is in [HANDOVER.md](HANDOVER.md)._\n\n### Owner actions (accounts and money)
- [ ] **Rotate leaked keys.** Git history holds old values of the Gemini key (still in local `.env`), the VAPID private key and the data.gov.in (Agmarknet) key. Replace each in its provider dashboard.
- [ ] **Set the missing GitHub secrets** `GEMINI_API_KEY`, `VAPID_PRIVATE_KEY`. Until then news classification and push notifications do not run.
- [ ] **Schools data** needs a data.gov.in key (`AGMARKNET_API_KEY`, the name is historical) and `UDISE_RESOURCE_ID`, and the data.gov.in API is currently unreachable; find another UDISE+ source or drop the schools page. Mandi prices no longer need any key.
- [ ] Renew `vizag.live` for 3–5 years (expires 2027-02-18).
- [ ] Trademark application (IP India), claim social handles, apply for AdSense.

### Engineering
- [x] **Panchang** (VL-TL50, 2026-10-11): Ported telangana-live's astronomical ephemeris calculation to Visakhapatnam coordinates (17.6868° N, 83.2185° E); live on `/panchang` via Next.js Edge route and client fallback, with unit tests.
- [x] **Astrologer AI Guidance** (VL-TL53, 2026-10-12): Ported "Ask Astrologer AI" Gemini 2.0 Flash muhurta advisor to `/api/v2/civic/pulse/panchang/query` and integrated into `/panchang` with strict prompt boundary isolation and unit test suite.
- [x] **Mandi prices** (VL-TL49, 2026-10-10): `backend/scripts/mandi_sync.py` reads the public Agmarknet API (no key) twice a day into `public/data/mandi.json` for Andhra Pradesh; shown on `/market-rates` and the farmers page.
- [ ] **No source connected** for gold, fuel, traffic, bus arrivals, landmark status, job matches, budget and MeeSeva centres: wire a real source for each, or remove the page.
- [ ] **Thin link-out pages:** about twenty routes now use `OfficialSourcePage` (court, pollution, port, property tax, water bill, councillors, …). Decide which to keep, merge or mark `noindex` so they do not count as thin content.
- [x] **Port page** (VL-TL52, 2026-10-12): Linked official Visakhapatnam Port Authority portal (https://vpt.shipping.gov.in/) under Ministry of Ports, Shipping and Waterways, daily berthing programmes, and MarineTraffic live AIS port tracking.
- [ ] **CI and backend deploy:** two recent `CI` failures and one failed `Deploy backend` run; find the cause.
- [ ] **Review remaining fixed content** against official sources: tourism, certificates and schemes guides, and the area list in `components/RegionSelector.tsx` (ward ids unverified).

### Before a sale
- [ ] Move the `vizag` schema out of the shared Talia Supabase project into its own project (steps in HANDOVER.md).
- [ ] Re-run `gitleaks` and the licence summary in IP.md; refresh HANDOVER.md.

### Growth (Phase 2)
- [ ] Email / WhatsApp Channel opt-in (an owned audience).
- [ ] Telugu versions of the most-read pages.
- [ ] Original data stories from the site's own history (rainfall, alerts).
- [ ] Two or three direct local sponsors through `/advertise`, with GST invoices.

## Remediation Backlog

_Verified 2026-10-02. **P0** = blocks launch, or shows users invented safety or health information; **P1** = pipeline and quality; **P2** = cost and clarity; **P3** = hygiene._

**Update, 2 Oct (later):** VZ-02, VZ-03 and VZ-04 fixed and live; VZ-01 mostly fixed (`www` live, apex still parked). New: VZ-14 (database paused), VZ-15 (possible simulated rows in the rate tables), VZ-16 (\"official\" wording). The rules behind these fixes are in [docs/DATA_STANDARDS.md](docs/DATA_STANDARDS.md), shared with telangana-live.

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
├── main_ingestion.py            ✅ VZ-05 scheduled twice daily (pulse_ingestion.yml)
├── agents/
│   ├── coastal_agent.py         ✅ VZ-03 returns nothing (was MD5-derived)
│   ├── healthcare_agent.py      ✅ VZ-03 returns nothing (was MD5-derived, incl. phone numbers)
│   ├── environment_agent.py     ✅ VZ-04 AQI and traffic return null (were MD5-derived)
│   ├── rates_scraper.py         ✅ VZ-04 writes nothing · ⚠ VZ-15 old simulated rows may remain
│   ├── mandi_, power_, tender_, rainfall_, schools_scraper.py
│   │                            ✅ return empty on failure, never fake data
│   └── tourism, transport, panchang, jobs, mee_seva, budget   ✅ VZ-13 audited 9 Oct: fixed lists removed (VL-TL45)
├── agents/gvmc_scraper.py       ✅ VZ-17 no schedule written until GVMC publishes one
├── agents/alerts_agent.py       ✅ no longer returns a fake flood alert; lazy Supabase client
├── main.py                      ✅ database outage → 503, not an unhandled exception
└── tests/                       ✅ VZ-07 33/33 pass in CI

infrastructure/
├── DNS (Hostinger)              ✅ VZ-01 apex vizag.live 308 → www (5 Oct)
├── Supabase project            ✅ VZ-14 `vizag` schema in the shared Talia project
├── GitHub secrets               ◐ Supabase + TypeSafe set; Gemini, Agmarknet, UDISE, VAPID missing
├── .github/workflows/
│   ├── pulse_ingestion.yml      ✅ VZ-05 committed and running
│   ├── ci.yml                   ✅ green since 4 Oct
│   └── deploy.yml               ✅ VZ-08 backend → Cloud Run, keyless (WIF)
└── uncommitted local work       ⚠ VZ-09 workflow, Dockerfile, migration, 4 modified files
```

### For the Product Owner

| ID | Issue | Impact on users and the business | Priority | Needed from PO |
|---|---|---|---|---|
| VZ-01 | Apex `vizag.live` still parked at Hostinger | Fixed 5 Oct: apex A record → 76.76.21.21; Vercel 308-redirects `vizag.live` to `www.vizag.live` with its own certificate | ✅ Fixed | None |
| VZ-02 | Production builds were failing since 4 Aug | Fixed 2 Oct; AGMARKNET and Schools pages now live | ✅ Fixed | — |
| VZ-03 | Beach safety, hospitals, phone numbers and blood stock were invented | Fixed 2 Oct: pages show \"not available\" until a real source exists | ✅ Fixed | Name real sources to bring the features back |
| VZ-04 | Prices, AQI, traffic, potholes and closures were invented | Fixed 2 Oct: same treatment; homepage weather bar uses real data only | ✅ Fixed | Same decision |
| VZ-14 | Database was paused | 4 Oct: moved to the `vizag` schema of the shared \"Talia\" Supabase project (free plan's two slots were full). Tables are empty until the scrapers run; pages stay empty until the backend is hosted (VZ-08) | ◐ Partly fixed | Schema live in Talia and the service key is set in GitHub; pages fill only once the backend is hosted (VZ-08) and ingestion runs (VZ-05) |
| VZ-05 | Ingestion never ran | Even real sources stay empty | ◐ Partly fixed | 4 Oct: it crashed after the first agent (missing log method); fixed and committed as manual-only. Schedule it once a working Gemini or data.gov.in key exists (VZ-20) |
| VZ-06 | Frontend CI failed before testing anything | Fixed 4 Oct: lockfile, ESLint config and 11 lint errors | ✅ Fixed | — |
| VZ-07 | Backend tests could not start | Fixed 4 Oct: 33/33 pass; also removed a fake flood alert the tests were enforcing | ✅ Fixed | — |
| VZ-08 | CD pipeline cannot deploy | Fixed 5 Oct: backend live on Cloud Run (`vizag-backend`, asia-south1) at https://vizag-backend-882653591881.asia-south1.run.app; deploys on backend changes via keyless Workload Identity; Supabase service key in Secret Manager. The site calls it via `NEXT_PUBLIC_BACKEND_URL` and the `/api/v2` rewrite | ✅ Fixed | Optional: an `api.vizag.live` custom domain (Cloud Run domain mapping is not offered in asia-south1; would need a load balancer or another region) |
| VZ-09 | Significant work exists only locally | Lost if the machine fails | ◐ Partly fixed | Analytics, news agent and GEMINI.md shipped 4 Oct (b7b6851). Still local: `pulse_ingestion.yml`, root `Dockerfile`, 3 screenshots, an obsolete migration |
| VZ-10 | README claims \"100% Completion\" | Misleads stakeholders | ✅ Fixed | 4 Oct: feature list now states what is live, built-but-waiting, or has no source |
| VZ-11 | Datadog synthetic tests failing since June | Alert noise | P2 | Keep Datadog or remove it |
| VZ-12 | Vercel framework preset unset | Fragile builds | ✅ Fixed | 4 Oct: preset set to Next.js |
| VZ-13 | Remaining agents not audited for simulated data (README advertises a Metro arrival board; Vizag has no metro) | Unknown | ✅ Fixed | 4 Oct: power (invented restoration times, customer counts, 08:00-12:00 slots), tenders (invented ids, budgets, deadlines) and the monitor (fixed 98% scores, hard-coded 99.8%) now store only source values. No metro board exists; README claim removed |
| VZ-15 | Simulated gold/fuel rows may still be in the database | Market-rates page would show old invented prices once the DB is back | ✅ Closed | Moot: the old database was not migrated; the new schema started empty |
| VZ-16 | Site calls itself \"official\" and \"Powered by AI + 45 Sources\", but also says \"Not an official government website\" | Misleading; a trust and ad-policy risk | P2 | Choose the wording |
| VZ-17 | Water schedules are assumed, not sourced | `scrape_supply_timings` writes 06:00 / 60 min for any area as if scheduled | ✅ Fixed | 4 Oct: no schedule is written until a real GVMC source exists |
| VZ-18 | Tech & AI Pulse added (4 Oct) | `/tech-pulse`: digital safety, government & AI, jobs & skills for Vizag and AP, from sourced, dated news; shared generator with telangana.live | ✅ Live | Set the `TYPESAFE_API_KEY` secret so the scheduled run uses judgment, not the keyword fallback; add a header link in `app/layout.tsx` |
| VZ-19 | Scraper sources are gone | APEPDCL outage pages and GVMC reservoirs return 404; `tender.ap.gov.in`, `rains.apsdma.ap.gov.in`, `planning.ap.gov.in` no longer resolve. Those pages stay empty | ◐ Partly fixed | 5 Oct: rainfall live from desweather.ap.gov.in (104 Vizag stations, IMD-category alerts; ingestion runs 09:00 and 21:00 IST). Still no source: power outages (APEPDCL), tenders (portal moved, session-based), GVMC reservoirs, MLA funds |
| VZ-20 | Ingestion has no working API keys | The Gemini key in `backend/.env` is rejected; no data.gov.in key (`AGMARKNET_API_KEY`, `UDISE_RESOURCE_ID`) exists | P0 | Create a Gemini key and a free data.gov.in key; add them as GitHub secrets |
| VZ-21 | Search engines were sent to a dead host | Fixed 5 Oct: robots.txt, sitemap, canonical and share metadata used bare vizag.live, which does not serve the site (VZ-01); now www.vizag.live | ✅ Fixed | Verify www.vizag.live in Google Search Console and submit the sitemap |
| VZ-22 | Official disaster alerts not used; /notices showed an invented flood warning | Fixed 5 Oct: /notices (now \"Official Alerts\" in the menu) shows IMD, CWC and AP SDMA alerts for Visakhapatnam from NDMA SACHET, refreshed every 30 minutes, with issuer, area and an \"until\" time. Its fallback \"Heavy Rain Warning: Gajuwaka Ward 65\" and a fake \"Post Notice\" button are gone | ✅ Fixed | None. No Visakhapatnam alert was active on 5 Oct, so the page shows the empty state until IMD or the SDMA issues one |
| VZ-23 | Plausible analytics wired but off | Cookieless analytics added 5 Oct; inactive until NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set in Vercel | P3 | Create a Plausible account and add www.vizag.live |
| VZ-24 | No way to earn from the site | Added 5 Oct, matching telangana.live: AdSense Auto ads (publisher shared with telangana; off on /sos, /notices, /hospitals, /pharmacy, /beach-safety, /tidal), `ads.txt`, a real `/privacy` page, `/advertise` with enquiries stored in `vizag.ad_enquiries` (public key may insert only), and \"Your business here\" house cards on the home page and /market-rates that become labelled Sponsored cards once a sponsor pays | ◐ Live; ads await approval | Add vizag.live in AdSense → Sites and request review; enable Web Analytics in the Vercel project |
| VZ-25 | Every page had the same title in search results | Fixed 5 Oct: all 41 client pages shared \"Vizag.live 2.0 \\| Civic Intelligence Portal\" and a description calling the site \"official\". Each now has its own title, description and canonical URL (e.g. \"Gold, Fuel & Mandi Prices in Vizag \\| Vizag.live\") | ✅ Fixed | — |
| VZ-26 | Shared links had no preview image | Fixed 5 Oct: every page pointed WhatsApp/Facebook/X at `/og-image.jpg`, which did not exist. Added a 1200×630 `og-image.png`, used on every page | ✅ Fixed | — |

### For the Business Analyst

| ID | Layer | Files | Acceptance criteria | Effort |
|---|---|---|---|---|
| VZ-01 | Infra | Hostinger DNS, Vercel domains | ✅ Done: `www` returns 200; apex `vizag.live` returns 308 to `www` | S |
| VZ-02 | Frontend | `tsconfig.json`, `app/page.tsx`, `components/CivicMap.tsx` | ✅ Done: ES2017 target; one shared `MapPoint` type; `tsc` 0 errors; production READY | S |
| VZ-03 | Backend + Frontend | `coastal_agent.py`, `healthcare_agent.py`; `app/beach-safety`, `app/hospitals`, Beach/Healthcare widgets | ✅ Done: agents return nothing; pages use `DataUnavailable`; 7 backend tests | M |
| VZ-04 | Backend + Frontend | `rates_scraper.py`, `environment_agent.py`; `app/aqi`, `app/traffic`, `HeroPulseBar`, AQI/LivePulse widgets | ✅ Done: same; `rates_scraper` writes nothing | M |
| VZ-14 | Infra + Backend | `supabase/migrations/20261004_vizag_schema.sql`, `core/db.py` | ✅ Schema created, RLS on, no public grants; all clients bound to `SUPABASE_SCHEMA`. Pending: exposed schema, backend hosting with the service key | M |
| VZ-05 | Infra | `.github/workflows/pulse_ingestion.yml`, secrets | ◐ Workflow fixed and committed (manual); schedule pending keys | S |
| VZ-06 | Frontend | `package.json`, `package-lock.json`, 7 TSX files | ✅ Done: `npm ci`, `npm run lint`, `tsc --noEmit` pass in CI | S |
| VZ-07 | Backend | `agents/alerts_agent.py`, `main.py`, `tests/` | ✅ Done: 33 tests collected and passing with CI placeholder env; DB outage → 503 | S–M |
| VZ-08 | Infra | `deploy.yml`, `ci.yml`, GCP project `project-08688f41-434f-4af0-a37` | ✅ Done: deploy job green; `/health` 200; `/api/v2/civic/reports` reads Supabase; CORS allows www.vizag.live | M |
| VZ-09 | All | see \"uncommitted local work\" | Each item committed or discarded deliberately | S |
| VZ-10 | Docs | `README.md` | ✅ Done | S |
| VZ-11 | Infra | Datadog synthetics | Passing or removed | S |
| VZ-12 | Infra | Vercel project settings | ✅ Done | S |
| VZ-13 | Backend | remaining agents | ✅ Done: `tests/test_scrapers_no_invented_values.py`, `tests/test_monitoring_tower.py` | M |
| VZ-15 | Data | `gold_rates`, `fuel_prices` tables | ✅ Closed (no data migrated) | VZ-19 | Backend | `agents/power_scraper.py`, `tender_scraper.py`, `rainfall_scraper.py`, `gvmc_scraper.py`, `lad_fund_scraper.py` | Rainfall agent reads desweather.ap.gov.in; others each have a reachable source or are removed | M–L |ites nothing | S |
| VZ-19 | Backend | `agents/power_scraper.py`, `tender_scraper.py`, `rainfall_scraper.py`, `gvmc_scraper.py`, `lad_fund_scraper.py` | ◐ Rainfall done (`tests/test_rainfall_scraper.py`); power, tenders, reservoirs, LAD remain | M–L |
| VZ-20 | Infra | GitHub secrets `GEMINI_API_KEY`, `AGMARKNET_API_KEY`, `UDISE_RESOURCE_ID` | A manual `pulse_ingestion` run shows News, Mandi and Schools as healthy on `/noc` | S |
| VZ-21 | Frontend | `app/robots.ts`, `app/sitemap.ts`, `app/layout.tsx`, 4 pages | ✅ Done: tsc, lint, build pass | S |
| VZ-22 | Backend | `core/sachet.py` (shared with telangana), `scripts/sachet_alerts.py`, `sachet_alerts.yml`, `lib/officialAlerts.ts`, `app/notices` | ✅ Done: static `public/data/alerts.json` (the backend is not hosted, VZ-08); tests `test_sachet.py`, `test_sachet_alerts.py`. Writing to vizag.alerts can follow once VZ-08 lands | M |
| VZ-23 | Infra | Vercel env | Pageviews visible in Plausible | S |
| VZ-24 | Frontend, DB | `lib/ads.ts`, `components/AdSenseScript.tsx`, `public/ads.txt`, `app/advertise`, `app/privacy`, `lib/adEnquiry.ts`, `components/SponsorSlot.tsx`, `lib/data/partners.ts`, migration `20261005_ad_enquiries.sql` | ✅ Code done: unit tests (`npm test`), tsc, lint, build pass; the public key can insert into `vizag.ad_enquiries` but not read it. Remaining: AdSense site approval | M |
| VZ-25 | Frontend | `lib/pageMeta.ts`, 41 route `layout.tsx` files, `app/layout.tsx` | ✅ Done: `tests/unit/pageMeta.test.ts` (every route has metadata; canonical per page; no \"official\" claim) | S |
| VZ-26 | Frontend | `public/og-image.png`, `lib/pageMeta.ts`, `app/layout.tsx` | ✅ Done: guard in `tests/unit/pageMeta.test.ts` | S |

Effort: **S** under half a day · **M** one to two days · **L** more than two days.
