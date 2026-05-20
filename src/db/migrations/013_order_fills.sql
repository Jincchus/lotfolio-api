CREATE TABLE order_fills (
  id         SERIAL PRIMARY KEY,
  order_id   INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  quantity   NUMERIC(18,8) NOT NULL,
  price      NUMERIC(18,4) NOT NULL,
  filled_at  TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
