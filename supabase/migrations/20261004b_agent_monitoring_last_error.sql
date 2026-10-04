-- MonitoringTower records the last error of a failing agent run.
ALTER TABLE vizag.agent_monitoring ADD COLUMN IF NOT EXISTS last_error TEXT;
