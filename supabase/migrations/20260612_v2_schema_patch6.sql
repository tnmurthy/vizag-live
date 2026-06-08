-- 1. Fix public.water_schedules table (HMWSSBScraper)
ALTER TABLE public.water_schedules ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'scheduled';

-- 2. Fix public.power_outages table (PowerScraper)
ALTER TABLE public.power_outages ADD COLUMN IF NOT EXISTS affected_customers INTEGER;
ALTER TABLE public.power_outages ADD COLUMN IF NOT EXISTS start_time TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.power_outages ADD COLUMN IF NOT EXISTS expected_restoration TIMESTAMPTZ;
ALTER TABLE public.power_outages ADD COLUMN IF NOT EXISTS reason TEXT;

-- 3. Fix public.public_works table (TenderScraper)
ALTER TABLE public.public_works ADD COLUMN IF NOT EXISTS area_id UUID REFERENCES public.areas(id) ON DELETE CASCADE;
ALTER TABLE public.public_works ADD COLUMN IF NOT EXISTS total_budget BIGINT;
ALTER TABLE public.public_works ADD COLUMN IF NOT EXISTS bid_deadline TIMESTAMPTZ;
ALTER TABLE public.public_works ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.public_works ADD COLUMN IF NOT EXISTS source_url TEXT;
