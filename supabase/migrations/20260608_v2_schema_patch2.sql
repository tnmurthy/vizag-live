-- agent_monitoring fixes
ALTER TABLE public.agent_monitoring ADD COLUMN IF NOT EXISTS data_latency_seconds INT;
ALTER TABLE public.agent_monitoring ADD COLUMN IF NOT EXISTS last_run TIMESTAMPTZ;
ALTER TABLE public.agent_monitoring ADD COLUMN IF NOT EXISTS accuracy_score INT;

-- accuracy_audit table
CREATE TABLE IF NOT EXISTS public.accuracy_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id TEXT,
    original_value TEXT,
    confidence_score INT,
    is_hallucination BOOLEAN,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- public.content table
CREATE TABLE IF NOT EXISTS public.content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT,
    description TEXT,
    source_url TEXT UNIQUE,
    published_at TIMESTAMPTZ,
    content_type TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- public.alerts table
CREATE TABLE IF NOT EXISTS public.alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT,
    severity TEXT,
    location TEXT,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- knowledge_base fixes
ALTER TABLE public.knowledge_base ADD COLUMN IF NOT EXISTS metadata JSONB;

-- officials fixes
ALTER TABLE public.officials ADD COLUMN IF NOT EXISTS lad_last_updated TIMESTAMPTZ;
