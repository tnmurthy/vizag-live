-- Migration: 20260613_vizag_localization.sql
-- Goal: Cleanse Hyderabad-centric data and seed Visakhapatnam (GVMC) specific hierarchy.

-- 1. Truncate existing data to ensure Vizag is distinct from Telangana/Hyderabad
TRUNCATE public.areas CASCADE;
TRUNCATE public.water_schedules CASCADE;
TRUNCATE public.power_outages CASCADE;
TRUNCATE public.officials CASCADE;
TRUNCATE public.news CASCADE;

-- 2. Seed Vizag Geographic Hierarchy (District > GVMC Zones > Wards)
-- Note: We use fixed UUIDs for the district and zones to make future migrations/seeding predictable.

-- Level 1: District
INSERT INTO public.areas (id, name, type) 
VALUES ('d0000000-0000-0000-0000-000000000001', 'Visakhapatnam', 'district');

-- Level 2: GVMC Zones
INSERT INTO public.areas (id, name, type, parent_id) VALUES 
('e0000001-0000-0000-0000-000000000001', 'Zone 1 (Bheemunipatnam)', 'district', 'd0000000-0000-0000-0000-000000000001'),
('e0000002-0000-0000-0000-000000000001', 'Zone 2 (Madhurawada)', 'district', 'd0000000-0000-0000-0000-000000000001'),
('e0000003-0000-0000-0000-000000000001', 'Zone 3 (Asilmetta)', 'district', 'd0000000-0000-0000-0000-000000000001'),
('e0000004-0000-0000-0000-000000000001', 'Zone 4 (Suryabagh)', 'district', 'd0000000-0000-0000-0000-000000000001'),
('e0000005-0000-0000-0000-000000000001', 'Zone 5 (Gajuwaka)', 'district', 'd0000000-0000-0000-0000-000000000001'),
('e0000006-0000-0000-0000-000000000001', 'Zone 6 (Vepagunta)', 'district', 'd0000000-0000-0000-0000-000000000001'),
('e0000007-0000-0000-0000-000000000001', 'Zone 7 (Anakapalli)', 'district', 'd0000000-0000-0000-0000-000000000001'),
('e0000008-0000-0000-0000-000000000001', 'Zone 8 (Bheemili)', 'district', 'd0000000-0000-0000-0000-000000000001');

-- Level 3: Sample Wards for Zone 5 (Industrial Area)
INSERT INTO public.areas (name, type, parent_id) VALUES 
('Ward 65 (Gajuwaka)', 'ward', 'e0000005-0000-0000-0000-000000000001'),
('Ward 66 (Auto Nagar)', 'ward', 'e0000005-0000-0000-0000-000000000001'),
('Ward 67 (Srinivasa Nagar)', 'ward', 'e0000005-0000-0000-0000-000000000001');

-- Level 3: Sample Wards for Zone 2 (IT/Tourism Area)
INSERT INTO public.areas (name, type, parent_id) VALUES 
('Ward 4 (Madhurawada)', 'ward', 'e0000002-0000-0000-0000-000000000001'),
('Ward 5 (PM Palem)', 'ward', 'e0000002-0000-0000-0000-000000000001');

-- 3. Create Vizag-specific tables for Coastal and Industrial Monitoring

-- Coastal Safety Alerts
CREATE TABLE IF NOT EXISTS public.coastal_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    area_id UUID REFERENCES public.areas(id) ON DELETE CASCADE,
    alert_type TEXT NOT NULL, -- 'High Tide', 'Cyclone Warning', 'Beach Safety'
    severity TEXT CHECK (severity IN ('info', 'warning', 'critical')),
    message TEXT NOT NULL,
    metadata JSONB, -- For tidal height, wind speeds, etc.
    valid_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Industrial Air Quality (AQI) for Vizag corridors
CREATE TABLE IF NOT EXISTS public.industrial_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    area_id UUID REFERENCES public.areas(id) ON DELETE CASCADE,
    pollutant_type TEXT NOT NULL, -- 'PM2.5', 'PM10', 'SO2', 'NO2'
    value FLOAT NOT NULL,
    unit TEXT DEFAULT 'µg/m³',
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable RLS and Permissions
ALTER TABLE public.coastal_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.industrial_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read Access" ON public.coastal_alerts FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON public.industrial_metrics FOR SELECT USING (true);

-- 5. Seed some initial Vizag data
INSERT INTO public.officials (name, role, area_id) 
VALUES ('GVMC Commissioner', 'Municipal Commissioner', 'd0000000-0000-0000-0000-000000000001');
