CREATE TABLE lots (
  id                        SERIAL PRIMARY KEY,
  user_id                   INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stock_id                  INT NOT NULL REFERENCES stocks(id),
  initial_quantity          NUMERIC(18,8) NOT NULL,
  remaining_quantity        NUMERIC(18,8) NOT NULL,
  purchase_price            NUMERIC(18,4) NOT NULL,
  purchased_at              TIMESTAMPTZ NOT NULL,
  exchange_rate_at_purchase NUMERIC(18,4),
  category_id               INT REFERENCES categories(id) ON DELETE SET NULL,
  source                    VARCHAR(10) NOT NULL DEFAULT 'APP',
  memo                      TEXT,
  needs_review              BOOLEAN NOT NULL DEFAULT false,
  deleted_at                TIMESTAMPTZ,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);
