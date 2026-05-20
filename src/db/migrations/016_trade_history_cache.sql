CREATE TABLE trade_history_cache (
  id                SERIAL PRIMARY KEY,
  user_id           INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  symbol            VARCHAR(20) NOT NULL,
  market            VARCHAR(5) NOT NULL,
  trade_type        VARCHAR(10) NOT NULL,
  price             NUMERIC(18,4) NOT NULL,
  quantity          NUMERIC(18,8) NOT NULL,
  traded_at         TIMESTAMPTZ NOT NULL,
  external_trade_id VARCHAR(100),
  external_order_id VARCHAR(100),
  dedupe_key        VARCHAR(200) NOT NULL UNIQUE,
  lot_id            INT REFERENCES lots(id) ON DELETE SET NULL,
  is_processed      BOOLEAN NOT NULL DEFAULT false,
  raw_data          JSONB,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
