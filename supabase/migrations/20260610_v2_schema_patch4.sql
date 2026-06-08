-- 1. Fix public.content table (BridgeAgent)
ALTER TABLE public.content ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';
ALTER TABLE public.content ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.content ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE public.content ADD COLUMN IF NOT EXISTS generated_code TEXT;
ALTER TABLE public.content ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.content ADD COLUMN IF NOT EXISTS token_usage INTEGER DEFAULT 0;

-- 2. Fix public.alerts table (RainfallSafetyAgent / AlertsAgent)
ALTER TABLE public.alerts ADD COLUMN IF NOT EXISTS type TEXT;
ALTER TABLE public.alerts ADD COLUMN IF NOT EXISTS message TEXT;
ALTER TABLE public.alerts ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 3. Fix public.officials table (LADFundScraper)
ALTER TABLE public.officials ADD COLUMN IF NOT EXISTS total_lad_allocation BIGINT;
ALTER TABLE public.officials ADD COLUMN IF NOT EXISTS party TEXT;
ALTER TABLE public.officials ADD COLUMN IF NOT EXISTS contact_json JSONB;

-- 4. Create public.gold_rates table
CREATE TABLE IF NOT EXISTS public.gold_rates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city TEXT NOT NULL,
    date DATE NOT NULL,
    purity TEXT DEFAULT '24K',
    price_per_10g NUMERIC,
    gold_24k NUMERIC,
    silver_rate NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create public.fuel_prices table
CREATE TABLE IF NOT EXISTS public.fuel_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city TEXT NOT NULL,
    date DATE NOT NULL,
    petrol_price NUMERIC,
    diesel_price NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create public.push_subscriptions table
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    area_id UUID REFERENCES public.areas(id) ON DELETE CASCADE,
    subscription_json JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
