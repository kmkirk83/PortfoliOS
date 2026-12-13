CREATE TABLE IF NOT EXISTS portfolio_runs (
  id BIGSERIAL PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','completed','failed')),
  trigger TEXT NOT NULL DEFAULT 'manual',
  scope JSONB NOT NULL DEFAULT '{}'::jsonb,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS portfolio_jobs (
  id BIGSERIAL PRIMARY KEY,
  run_id BIGINT NOT NULL REFERENCES portfolio_runs(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','leased','completed','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lease_owner TEXT,
  lease_expires_at TIMESTAMPTZ,
  result JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS portfolio_jobs_claim_idx
  ON portfolio_jobs (available_at, id) WHERE status IN ('queued','leased');
CREATE INDEX IF NOT EXISTS portfolio_jobs_run_idx ON portfolio_jobs (run_id, id);
CREATE INDEX IF NOT EXISTS portfolio_runs_created_idx ON portfolio_runs (created_at DESC);

CREATE TABLE IF NOT EXISTS repository_scans (
  id BIGSERIAL PRIMARY KEY,
  run_id BIGINT NOT NULL REFERENCES portfolio_runs(id) ON DELETE CASCADE,
  repository_full_name TEXT NOT NULL,
  default_branch TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','scanned','partial','failed','unavailable')),
  findings JSONB NOT NULL DEFAULT '[]'::jsonb,
  coverage JSONB NOT NULL DEFAULT '{}'::jsonb,
  error TEXT,
  scanned_at TIMESTAMPTZ,
  UNIQUE (run_id, repository_full_name)
);
