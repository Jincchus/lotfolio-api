CREATE TABLE orders (
  id              SERIAL PRIMARY KEY,
  user_id         INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stock_id        INT NOT NULL REFERENCES stocks(id),
  toss_order_id   VARCHAR(100) UNIQUE,
  order_type      VARCHAR(10) NOT NULL,
  side            VARCHAR(5) NOT NULL,
  quantity        NUMERIC(18,8) NOT NULL,
  price           NUMERIC(18,4),
  status          VARCHAR(20) NOT NULL DEFAULT 'REQUESTING',
  filled_quantity NUMERIC(18,8) NOT NULL DEFAULT 0,
  avg_fill_price  NUMERIC(18,4),
  lot_id          INT REFERENCES lots(id) ON DELETE SET NULL,
  idempotency_key VARCHAR(100) NOT NULL UNIQUE,
  source          VARCHAR(10) NOT NULL DEFAULT 'APP',
  error_message   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
