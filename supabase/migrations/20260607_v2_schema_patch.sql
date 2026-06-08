-- 1. Fix agent_monitoring (Root cause of heart_beat failure for all agents)
CREATE TABLE IF NOT EXISTS public.agent_monitoring (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_name TEXT NOT NULL,
    status TEXT,
    last_heartbeat TIMESTAMPTZ,
    avg_latency_ms INT
);
ALTER TABLE public.agent_monitoring DROP CONSTRAINT IF EXISTS agent_monitoring_agent_name_key;
ALTER TABLE public.agent_monitoring ADD CONSTRAINT agent_monitoring_agent_name_key UNIQUE (agent_name);

-- 2. Fix news (Root cause of BridgeAgent failure)
ALTER TABLE public.news ADD COLUMN IF NOT EXISTS source_url TEXT;
ALTER TABLE public.news ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.news ADD COLUMN IF NOT EXISTS ai_relevance_score INT DEFAULT 0;
ALTER TABLE public.news ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.news ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE public.news ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false;

ALTER TABLE public.news DROP CONSTRAINT IF EXISTS news_source_url_key;
ALTER TABLE public.news ADD CONSTRAINT news_source_url_key UNIQUE (source_url);

-- 3. Fix water_schedules (Root cause of HMWSSB_Timings failure)
ALTER TABLE public.water_schedules ADD COLUMN IF NOT EXISTS duration_minutes INT DEFAULT 60;

-- 4. Fix public_works (Root cause of Tender_Scraper failure)
CREATE TABLE IF NOT EXISTS public.public_works (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tender_id TEXT NOT NULL,
    title TEXT,
    department TEXT,
    status TEXT,
    budget_allocated BIGINT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.public_works DROP CONSTRAINT IF EXISTS public_works_tender_id_key;
ALTER TABLE public.public_works ADD CONSTRAINT public_works_tender_id_key UNIQUE (tender_id);

-- 5. Fix citizen_reports missing fields
ALTER TABLE public.citizen_reports ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.citizen_reports ADD COLUMN IF NOT EXISTS sentiment TEXT;
ALTER TABLE public.citizen_reports ADD COLUMN IF NOT EXISTS priority TEXT;
ALTER TABLE public.citizen_reports ADD COLUMN IF NOT EXISTS department TEXT;
ALTER TABLE public.citizen_reports ADD COLUMN IF NOT EXISTS ai_metadata JSONB;

-- 6. Ensure Mandi, Rainfall, and LAD tables exist
CREATE TABLE IF NOT EXISTS public.mandi_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    market TEXT,
    state TEXT,
    commodity TEXT,
    min_price NUMERIC,
    max_price NUMERIC,
    modal_price NUMERIC,
    unit TEXT,
    date DATE,
    source TEXT,
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rainfall_data (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    area_id UUID REFERENCES public.areas(id),
    mm_recorded NUMERIC,
    flood_alert BOOLEAN,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lad_funds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mla_name TEXT,
    constituency TEXT,
    total_fund BIGINT,
    spent_fund BIGINT,
    last_updated TIMESTAMPTZ DEFAULT NOW()
);
