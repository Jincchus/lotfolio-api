CREATE TABLE api_sync_jobs (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_type    VARCHAR(30) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  started_at  TIMESTAMPTZ,
  finished_at TIMESTAMPTZ,
  error       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
