-- MonitoringTower records the last error of a failing agent run.
ALTER TABLE vizag.agent_monitoring ADD COLUMN IF NOT EXISTS last_error TEXT;

-- Rows stored by the last run; with it the monitor tells "no data" from "healthy".
ALTER TABLE vizag.agent_monitoring ADD COLUMN IF NOT EXISTS last_items INTEGER;
