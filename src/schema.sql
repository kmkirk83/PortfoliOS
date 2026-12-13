CREATE TABLE IF NOT EXISTS repositories (
  full_name text PRIMARY KEY,
  default_branch text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  last_scanned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS jobs (
  id bigserial PRIMARY KEY,
  repository_full_name text NOT NULL REFERENCES repositories(full_name),
  kind text NOT NULL DEFAULT 'completion',
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','dispatched','running','succeeded','failed','blocked','cancelled')),
  priority integer NOT NULL DEFAULT 100,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  result jsonb,
  error text,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  started_at timestamptz,
  finished_at timestamptz
);
CREATE INDEX IF NOT EXISTS jobs_queue_idx ON jobs(status, priority, created_at);
CREATE TABLE IF NOT EXISTS execution_events (
  id bigserial PRIMARY KEY,
  job_id bigint REFERENCES jobs(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
