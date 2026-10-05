-- Per-station 24-hour rainfall from the AP DES automatic weather network
-- (backend/agents/rainfall_scraper.py). One row per station per period.
ALTER TABLE vizag.rainfall_data
    ADD COLUMN IF NOT EXISTS station_id   TEXT,
    ADD COLUMN IF NOT EXISTS mandal       TEXT,
    ADD COLUMN IF NOT EXISTS location     TEXT,
    ADD COLUMN IF NOT EXISTS period_start TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS period_end   TIMESTAMPTZ;
ALTER TABLE vizag.rainfall_data
    ADD CONSTRAINT rainfall_data_station_period_key UNIQUE (station_id, period_end);
CREATE INDEX IF NOT EXISTS rainfall_data_period_end_idx ON vizag.rainfall_data (period_end DESC);
