CREATE TABLE sell_histories (
  id                    SERIAL PRIMARY KEY,
  lot_id                INT NOT NULL REFERENCES lots(id),
  order_id              INT REFERENCES orders(id) ON DELETE SET NULL,
  user_id               INT NOT NULL REFERENCES users(id),
  sell_price            NUMERIC(18,4) NOT NULL,
  sell_quantity         NUMERIC(18,8) NOT NULL,
  sell_date             DATE NOT NULL,
  realized_profit       NUMERIC(18,4) NOT NULL,
  exchange_rate_at_sell NUMERIC(18,4),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
