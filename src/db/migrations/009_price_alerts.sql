CREATE TABLE price_alerts (
  id           SERIAL PRIMARY KEY,
  user_id      INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stock_id     INT NOT NULL REFERENCES stocks(id),
  alert_type   VARCHAR(20) NOT NULL,
  target_value NUMERIC(18,4) NOT NULL,
  is_triggered BOOLEAN NOT NULL DEFAULT false,
  is_active    BOOLEAN NOT NULL DEFAULT true,
  triggered_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
