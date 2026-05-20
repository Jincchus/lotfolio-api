CREATE TABLE exchange_rates (
  id         SERIAL PRIMARY KEY,
  date       DATE UNIQUE NOT NULL,
  usd_to_krw NUMERIC(18,4) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
