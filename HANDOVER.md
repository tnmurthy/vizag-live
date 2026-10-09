# Handover: vizag.live

What a new owner needs to run the site. Checked 2026-10-09. Secret values are
never written here, only their names.

## Accounts and assets

| Asset | Where | Notes |
|---|---|---|
| Domain `vizag.live` | Hostinger (registrar and DNS) | Registered 2026-02-18, expires 2027-02-18. Earlier owners held the name before 2026 (Wayback 2021–2025, including an unrelated "JoinMyLiveStream" site). Registrar transfer lock applies for 60 days after a change of registrant. |
| Source code | GitHub `tnmurthy/vizag-live` (private) | `main` is production. LICENSE: all rights reserved. |
| Frontend hosting | Vercel project `vizag-live` (team `narayanamurthy-ts-projects`) | Next.js in `frontend/`. Deploys every push to `main`. |
| Backend | Google Cloud Run service `vizag-backend`, region `asia-south1`, GCP project `project-08688f41-434f-4af0-a37` | FastAPI in `backend/`. Deployed by `.github/workflows/deploy.yml` through Workload Identity Federation (deployer `vizag-deployer@…`, runtime `vizag-backend-run@…`); no JSON key is stored. |
| Database | Supabase project **Talia** (`onsmkbwqucvbzggugmmn`), schema `vizag` | Talia is shared with the owner's other apps and the `telangana` schema. A buyer gets a dump of `vizag`, not the project. |
| Analytics / ads | Google Analytics 4, Tag Manager, Search Console, AdSense | Grant the buyer owner access; do not hand over the Google account. |

## Scheduled jobs (GitHub Actions)

| Workflow | Schedule (UTC) | What it does |
|---|---|---|
| `pulse_ingestion.yml` | 03:30 and 15:30 | `backend/main_ingestion.py`: GVMC, APEPDCL outages, mandi, news, tenders, rainfall, schools |
| `sachet_alerts.yml` | every 30 min | NDMA SACHET alerts → `frontend/public/data/alerts.json` |
| `tech_pulse.yml` | 3× daily | Tech pulse, LLM pricing, AI market radar |
| `mandi_sync.yml` | 03:00 and 13:00 | Andhra Pradesh mandi prices and MSPs from Agmarknet → `frontend/public/data/mandi.json` |
| `seo_agent.yml` | daily | SEO report |
| `deploy.yml` | push to `main` (backend paths) | Builds and deploys the Cloud Run backend |

## Secrets

**GitHub Actions secrets set:** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TYPESAFE_API_KEY`.

**Referenced by workflows but not set:** `GEMINI_API_KEY`, `AGMARKNET_API_KEY`
(now used only by the schools agent as a data.gov.in key), `UDISE_RESOURCE_ID`,
`VAPID_PRIVATE_KEY`. Without them, news classification, school data and push
notifications do not run, which is why those tables are empty. Mandi prices
need no key (see below).

**Vercel environment variables:** `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable; only `vizag.ad_enquiries`
insert is granted), `NEXT_PUBLIC_BACKEND_URL` (the Cloud Run URL),
`NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GTM_ID`.

**Rotate at handover:** every key above, plus any key that appears in git
history. A gitleaks scan on 2026-10-09 found `frontend/.env.local` committed
in the past and real keys in `.env.example` files (Gemini, VAPID,
data.gov.in, and keys for a Supabase project that has since been deleted).

## Restore and move the database

```bash
supabase db dump --db-url "$TALIA_DB_URL" --schema vizag -f vizag.sql
supabase db dump --db-url "$TALIA_DB_URL" --schema vizag --data-only -f vizag_data.sql
psql "$NEW_DB_URL" -f vizag.sql -f vizag_data.sql
```

Then update the Vercel variables, the GitHub secrets and the Cloud Run
service's environment, and redeploy both.

User data held (2026-10-09): `citizen_reports` 0 rows, `ad_enquiries` 0,
`push_subscriptions` 0. `rainfall_data` holds about 620 rows.

## Verify after transfer

```bash
cd frontend && npm ci && npm test && npm run build
cd ../backend && pip install -r requirements.txt && pytest tests/
```

Then trigger `pulse_ingestion.yml` and `sachet_alerts.yml` by hand and check
`/sources`, `/notices` and the home page alert banner.

## Known gaps

- Gold, fuel, traffic, bus arrivals, tourism status, panchang, budget, job
  matches and MeeSeva centres have no source connected; their agents return
  nothing and the pages say so.
- About twenty pages now point to official sites instead of showing data
  (court, pollution, port, property tax, water bill, councillors and others);
  see `components/OfficialSourcePage.tsx` and `/sources`.
