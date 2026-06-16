-- Fix missing fields for remaining failing scrapers
ALTER TABLE public.officials ADD COLUMN IF NOT EXISTS spent_lad_funds BIGINT;
ALTER TABLE public.alerts ADD COLUMN IF NOT EXISTS area_id UUID REFERENCES public.areas(id);
