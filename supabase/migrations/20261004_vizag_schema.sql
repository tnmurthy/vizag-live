-- vizag.live data, in its own schema inside the shared "Talia" Supabase
-- project (moved 2026-10-04 from the paused project xgzxbenwlcmqtloajroi).
--
-- Consolidates migrations 20260606..20260810 into the final shape the code
-- uses, and fixes two gaps in that history: mandi_prices never had the
-- `city` column the API filters on, and news never had `city`.
-- Data was not copied: it is re-scraped, and some old rows were simulated
-- (backlog VZ-15).
--
-- Access model: only the FastAPI backend touches the database, with the
-- service_role key. The browser never does, so anon gets no grants at all.

CREATE EXTENSION IF NOT EXISTS vector  WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

CREATE SCHEMA IF NOT EXISTS vizag;
GRANT USAGE ON SCHEMA vizag TO service_role;

-- ── Geography ──────────────────────────────────────────────────────────────
CREATE TABLE vizag.areas (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name       TEXT NOT NULL,
    type       TEXT NOT NULL CHECK (type IN ('district', 'mandal', 'ward', 'village',
                                             'assembly_constituency', 'parliamentary_constituency')),
    parent_id  UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ── Civic services ─────────────────────────────────────────────────────────
CREATE TABLE vizag.water_schedules (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id          UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    day_of_week      INT,
    start_time       TIME,
    duration_minutes INT DEFAULT 60,
    status           TEXT DEFAULT 'scheduled'
);
CREATE INDEX ON vizag.water_schedules (area_id);

CREATE TABLE vizag.power_outages (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id              UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    type                 TEXT,
    status               TEXT,
    affected_customers   INTEGER,
    start_time           TIMESTAMPTZ DEFAULT now(),
    expected_restoration TIMESTAMPTZ,
    reason               TEXT
);
CREATE INDEX ON vizag.power_outages (area_id);

CREATE TABLE vizag.citizen_reports (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id      UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    title        TEXT,
    description  TEXT,
    category     TEXT,
    sentiment    TEXT,
    priority     TEXT,
    department   TEXT,
    ai_metadata  JSONB,
    upvote_count INTEGER NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ON vizag.citizen_reports (area_id, created_at DESC);

CREATE TABLE vizag.officials (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id              UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    name                 TEXT,
    role                 TEXT,
    party                TEXT,
    contact_json         JSONB,
    total_lad_allocation BIGINT,
    spent_lad_funds      BIGINT,
    lad_last_updated     TIMESTAMPTZ
);

CREATE TABLE vizag.public_works (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tender_id        TEXT NOT NULL UNIQUE,
    area_id          UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    title            TEXT,
    department       TEXT,
    status           TEXT,
    description      TEXT,
    budget_allocated BIGINT,
    total_budget     BIGINT,
    bid_deadline     TIMESTAMPTZ,
    source_url       TEXT,
    created_at       TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vizag.alerts (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id     UUID REFERENCES vizag.areas(id),
    type        TEXT,
    title       TEXT,
    message     TEXT,
    description TEXT,
    severity    TEXT,
    location    TEXT,
    is_active   BOOLEAN DEFAULT true,
    created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vizag.coastal_alerts (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id     UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    alert_type  TEXT NOT NULL,
    severity    TEXT CHECK (severity IN ('info', 'warning', 'critical')),
    message     TEXT NOT NULL,
    metadata    JSONB,
    valid_until TIMESTAMPTZ,
    created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vizag.industrial_metrics (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id        UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    pollutant_type TEXT NOT NULL,
    value          DOUBLE PRECISION NOT NULL,
    unit           TEXT DEFAULT 'µg/m³',
    recorded_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vizag.rainfall_data (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id     UUID REFERENCES vizag.areas(id),
    mm_recorded NUMERIC,
    flood_alert BOOLEAN,
    recorded_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vizag.push_subscriptions (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id           UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    subscription_json JSONB NOT NULL,
    created_at        TIMESTAMPTZ DEFAULT now()
);

-- ── Prices ─────────────────────────────────────────────────────────────────
CREATE TABLE vizag.mandi_prices (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    market          TEXT,
    city            TEXT,
    state           TEXT,
    commodity       TEXT,
    variety         TEXT NOT NULL DEFAULT '',
    grade           TEXT NOT NULL DEFAULT '',
    min_price       NUMERIC,
    max_price       NUMERIC,
    modal_price     NUMERIC,
    arrivals_tonnes NUMERIC(10, 2) NOT NULL DEFAULT 0,
    unit            TEXT NOT NULL DEFAULT 'Quintal',
    date            DATE,
    source          TEXT,
    source_url      TEXT,
    last_updated    TIMESTAMPTZ DEFAULT now(),
    CONSTRAINT mandi_prices_market_commodity_date_key UNIQUE (market, commodity, date)
);
CREATE INDEX ON vizag.mandi_prices (city, date DESC);

CREATE TABLE vizag.gold_rates (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    city          TEXT NOT NULL,
    date          DATE NOT NULL,
    purity        TEXT DEFAULT '24K',
    price_per_10g NUMERIC,
    gold_24k      NUMERIC,
    silver_rate   NUMERIC,
    created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vizag.fuel_prices (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    city         TEXT NOT NULL,
    date         DATE NOT NULL,
    petrol_price NUMERIC,
    diesel_price NUMERIC,
    created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vizag.lad_funds (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mla_name     TEXT,
    constituency TEXT,
    total_fund   BIGINT,
    spent_fund   BIGINT,
    last_updated TIMESTAMPTZ DEFAULT now()
);

-- ── News and content ───────────────────────────────────────────────────────
CREATE TABLE vizag.news (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id            UUID REFERENCES vizag.areas(id) ON DELETE CASCADE,
    title              TEXT,
    content            TEXT,
    category           TEXT,
    ai_relevance_score INT DEFAULT 0,
    source_url         TEXT UNIQUE,
    image_url          TEXT,
    city               TEXT,
    is_verified        BOOLEAN DEFAULT false,
    published_at       TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ON vizag.news (published_at DESC);

-- Kept for the in-progress news_agent rewrite (migration 20260810).
CREATE TABLE vizag.news_articles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           TEXT NOT NULL,
    summary         TEXT,
    category        TEXT NOT NULL,
    sentiment       TEXT DEFAULT 'neutral',
    relevance_score INTEGER DEFAULT 0,
    is_civic        BOOLEAN DEFAULT false,
    source_url      TEXT UNIQUE NOT NULL,
    published_at    TIMESTAMPTZ DEFAULT now(),
    city            TEXT DEFAULT 'Visakhapatnam',
    created_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ON vizag.news_articles (city, published_at DESC);

CREATE TABLE vizag.content (
    id               BIGSERIAL PRIMARY KEY,
    title            TEXT UNIQUE NOT NULL,
    category         TEXT NOT NULL,
    content          TEXT,
    source_url       TEXT,
    generated_code   TEXT,
    status           TEXT DEFAULT 'active',
    token_usage      INTEGER DEFAULT 0,
    civic_tags       TEXT[] DEFAULT '{}',
    entities         JSONB DEFAULT '{}'::jsonb,
    district         VARCHAR(100),
    vector_embedding extensions.vector(768),
    created_at       TIMESTAMPTZ DEFAULT now(),
    updated_at       TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vizag.civic_correlations (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_id        BIGINT REFERENCES vizag.content(id) ON DELETE CASCADE,
    entity_type       VARCHAR(50) NOT NULL,
    entity_id         VARCHAR(100) NOT NULL,
    correlation_score DOUBLE PRECISION DEFAULT 1.0,
    is_active         BOOLEAN DEFAULT true,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE vizag.knowledge_base (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content    TEXT NOT NULL,
    embedding  extensions.vector(1536),
    metadata   JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ── Schools (UDISE+) ───────────────────────────────────────────────────────
CREATE TABLE vizag.schools (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    udise_code       TEXT UNIQUE,
    school_name      TEXT NOT NULL,
    management       TEXT,
    management_group TEXT,
    school_category  TEXT,
    school_level     TEXT,
    medium           TEXT,
    gender_type      TEXT,
    total_enrolment  INTEGER DEFAULT 0,
    boys_enrolment   INTEGER DEFAULT 0,
    girls_enrolment  INTEGER DEFAULT 0,
    total_teachers   INTEGER DEFAULT 0,
    male_teachers    INTEGER DEFAULT 0,
    female_teachers  INTEGER DEFAULT 0,
    pass_percentage  NUMERIC(5, 2),
    academic_year    TEXT,
    block_name       TEXT,
    cluster_name     TEXT,
    village          TEXT,
    address          TEXT,
    pincode          TEXT,
    district         TEXT NOT NULL DEFAULT 'Visakhapatnam',
    state            TEXT NOT NULL DEFAULT 'Andhra Pradesh',
    city             TEXT NOT NULL DEFAULT 'Visakhapatnam',
    latitude         NUMERIC(10, 7),
    longitude        NUMERIC(10, 7),
    source           TEXT DEFAULT 'UDISE+ / data.gov.in',
    source_url       TEXT,
    last_updated     TIMESTAMPTZ DEFAULT now(),
    created_at       TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ON vizag.schools (district);
CREATE INDEX ON vizag.schools (management_group);
CREATE INDEX ON vizag.schools USING gin (school_name extensions.gin_trgm_ops);

-- ── Operations ─────────────────────────────────────────────────────────────
CREATE TABLE vizag.agent_monitoring (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_name           TEXT NOT NULL UNIQUE,
    status               TEXT,
    last_heartbeat       TIMESTAMPTZ,
    last_run             TIMESTAMPTZ,
    avg_latency_ms       INT,
    data_latency_seconds INT,
    accuracy_score       INT
);

CREATE TABLE vizag.accuracy_audit (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id         TEXT,
    original_value   TEXT,
    confidence_score INT,
    is_hallucination BOOLEAN,
    created_at       TIMESTAMPTZ DEFAULT now()
);

-- ── Seed: GVMC hierarchy (fixed ids are referenced by the API) ─────────────
INSERT INTO vizag.areas (id, name, type) VALUES
    ('d0000000-0000-0000-0000-000000000001', 'Visakhapatnam', 'district');
INSERT INTO vizag.areas (id, name, type, parent_id) VALUES
    ('e0000001-0000-0000-0000-000000000001', 'Zone 1 (Bheemunipatnam)', 'district', 'd0000000-0000-0000-0000-000000000001'),
    ('e0000002-0000-0000-0000-000000000001', 'Zone 2 (Madhurawada)',    'district', 'd0000000-0000-0000-0000-000000000001'),
    ('e0000003-0000-0000-0000-000000000001', 'Zone 3 (Asilmetta)',      'district', 'd0000000-0000-0000-0000-000000000001'),
    ('e0000004-0000-0000-0000-000000000001', 'Zone 4 (Suryabagh)',      'district', 'd0000000-0000-0000-0000-000000000001'),
    ('e0000005-0000-0000-0000-000000000001', 'Zone 5 (Gajuwaka)',       'district', 'd0000000-0000-0000-0000-000000000001'),
    ('e0000006-0000-0000-0000-000000000001', 'Zone 6 (Vepagunta)',      'district', 'd0000000-0000-0000-0000-000000000001'),
    ('e0000007-0000-0000-0000-000000000001', 'Zone 7 (Anakapalli)',     'district', 'd0000000-0000-0000-0000-000000000001'),
    ('e0000008-0000-0000-0000-000000000001', 'Zone 8 (Bheemili)',       'district', 'd0000000-0000-0000-0000-000000000001');
INSERT INTO vizag.areas (name, type, parent_id) VALUES
    ('Ward 65 (Gajuwaka)',        'ward', 'e0000005-0000-0000-0000-000000000001'),
    ('Ward 66 (Auto Nagar)',      'ward', 'e0000005-0000-0000-0000-000000000001'),
    ('Ward 67 (Srinivasa Nagar)', 'ward', 'e0000005-0000-0000-0000-000000000001'),
    ('Ward 4 (Madhurawada)',      'ward', 'e0000002-0000-0000-0000-000000000001'),
    ('Ward 5 (PM Palem)',         'ward', 'e0000002-0000-0000-0000-000000000001');

-- ── Privileges + RLS: backend (service_role) only ──────────────────────────
GRANT ALL ON ALL TABLES    IN SCHEMA vizag TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA vizag TO service_role;

DO $$
DECLARE t record;
BEGIN
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'vizag' LOOP
        EXECUTE format('ALTER TABLE vizag.%I ENABLE ROW LEVEL SECURITY', t.tablename);
    END LOOP;
END $$;
