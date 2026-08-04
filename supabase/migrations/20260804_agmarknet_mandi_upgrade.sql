-- Migration: AGMARKNET mandi_prices schema upgrade
-- Adds variety, grade, arrivals_tonnes, source_url columns and a unique
-- constraint on (market, commodity, date) so the scraper can use upsert.
-- ---------------------------------------------------------------------------

-- 1. Add new columns (idempotent)
ALTER TABLE mandi_prices
  ADD COLUMN IF NOT EXISTS variety        TEXT    NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS grade         TEXT    NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS arrivals_tonnes NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS source_url    TEXT,
  ADD COLUMN IF NOT EXISTS unit          TEXT    NOT NULL DEFAULT 'Quintal';

-- 2. Unique constraint for upsert-on-conflict
--    Drop first in case of leftover from a failed earlier attempt.
ALTER TABLE mandi_prices
  DROP CONSTRAINT IF EXISTS mandi_prices_market_commodity_date_key;

ALTER TABLE mandi_prices
  ADD CONSTRAINT mandi_prices_market_commodity_date_key
  UNIQUE (market, commodity, date);

-- 3. Index to speed up the city + date queries the API endpoint issues
CREATE INDEX IF NOT EXISTS idx_mandi_prices_city_date
  ON mandi_prices (city, date DESC);

-- 4. Update RLS policy comment for clarity
COMMENT ON TABLE mandi_prices IS
  'AGMARKNET daily wholesale commodity prices for AP mandis via data.gov.in API.';
