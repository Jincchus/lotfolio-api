CREATE TABLE price_snapshots (
  id          SERIAL PRIMARY KEY,
  symbol      VARCHAR(20) NOT NULL,
  market      VARCHAR(5) NOT NULL,
  price       NUMERIC(18,4) NOT NULL,
  change_rate NUMERIC(8,4),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL,
  UNIQUE(symbol, market)
);
