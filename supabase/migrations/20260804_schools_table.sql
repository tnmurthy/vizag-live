-- Migration: Schools dashboard — UDISE+ data for Visakhapatnam
-- Source: data.gov.in UDISE+ API (AGMARKNET_API_KEY works for all data.gov.in resources)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.schools (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- UDISE+ identifiers
  udise_code        TEXT UNIQUE,                   -- 11-digit UDISE school code
  school_name       TEXT NOT NULL,

  -- Classification
  management        TEXT,   -- Government, Government Aided, Private Unaided, Central Govt, etc.
  management_group  TEXT,   -- govt | aided | private | central  (normalised for filters)
  school_category   TEXT,   -- "Primary (1-5)", "Upper Primary (1-8)", "High School (1-10)", etc.
  school_level      TEXT,   -- primary | upper_primary | secondary | senior_secondary (normalised)
  medium            TEXT,   -- Telugu, English, Hindi, Urdu, etc.
  gender_type       TEXT,   -- co_ed | boys | girls

  -- Enrolment & staffing
  total_enrolment   INTEGER DEFAULT 0,
  boys_enrolment    INTEGER DEFAULT 0,
  girls_enrolment   INTEGER DEFAULT 0,
  total_teachers    INTEGER DEFAULT 0,
  male_teachers     INTEGER DEFAULT 0,
  female_teachers   INTEGER DEFAULT 0,

  -- Academic performance
  pass_percentage   NUMERIC(5, 2),
  academic_year     TEXT,                          -- e.g. "2023-24"

  -- Location
  block_name        TEXT,                          -- mandal / CD-block
  cluster_name      TEXT,
  village           TEXT,
  address           TEXT,
  pincode           TEXT,
  district          TEXT NOT NULL DEFAULT 'Visakhapatnam',
  state             TEXT NOT NULL DEFAULT 'Andhra Pradesh',
  city              TEXT NOT NULL DEFAULT 'Visakhapatnam',
  latitude          NUMERIC(10, 7),
  longitude         NUMERIC(10, 7),

  -- Meta
  source            TEXT DEFAULT 'UDISE+ / data.gov.in',
  source_url        TEXT,
  last_updated      TIMESTAMPTZ DEFAULT NOW(),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_schools_district          ON public.schools (district);
CREATE INDEX IF NOT EXISTS idx_schools_management_group  ON public.schools (management_group);
CREATE INDEX IF NOT EXISTS idx_schools_level             ON public.schools (school_level);
CREATE INDEX IF NOT EXISTS idx_schools_medium            ON public.schools (medium);
CREATE INDEX IF NOT EXISTS idx_schools_name_trgm         ON public.schools USING gin (school_name gin_trgm_ops);

-- Enable trigram extension for name search (safe if already exists)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- RLS: public read, backend write only
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read schools" ON public.schools;
CREATE POLICY "Public read schools" ON public.schools FOR SELECT USING (true);

COMMENT ON TABLE public.schools IS
  'UDISE+ school data for Visakhapatnam district. '
  'Populated by schools_scraper.py via data.gov.in API. '
  'Re-run once per academic year (July) after UDISE+ publishes annual data.';
