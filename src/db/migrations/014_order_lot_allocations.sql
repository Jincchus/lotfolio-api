CREATE TABLE order_lot_allocations (
  id                 SERIAL PRIMARY KEY,
  order_id           INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  lot_id             INT NOT NULL REFERENCES lots(id),
  requested_quantity NUMERIC(18,8) NOT NULL,
  filled_quantity    NUMERIC(18,8) NOT NULL DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
