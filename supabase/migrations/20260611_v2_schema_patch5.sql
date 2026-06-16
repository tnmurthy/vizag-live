-- Drop existing content table if it exists to clean up type mismatches
DROP TABLE IF EXISTS public.content CASCADE;

-- Create content table with BIGSERIAL id (matching V1 schema)
CREATE TABLE public.content (
  id BIGSERIAL PRIMARY KEY,
  title TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  content TEXT,
  source_url TEXT,
  generated_code TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  token_usage INTEGER DEFAULT 0,
  civic_tags TEXT[] DEFAULT '{}',
  entities JSONB DEFAULT '{}'::jsonb,
  district VARCHAR(100),
  vector_embedding vector(768)
);

-- Create civic_correlations table referencing content(id)
CREATE TABLE IF NOT EXISTS public.civic_correlations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content_id BIGINT REFERENCES public.content(id) ON DELETE CASCADE,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  correlation_score DOUBLE PRECISION DEFAULT 1.0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_content_category ON public.content(category);
CREATE INDEX IF NOT EXISTS idx_content_status ON public.content(status);
CREATE INDEX IF NOT EXISTS idx_correlations_entity ON public.civic_correlations(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_correlations_content ON public.civic_correlations(content_id);
