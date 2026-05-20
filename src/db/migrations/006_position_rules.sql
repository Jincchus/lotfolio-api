CREATE TABLE position_rules (
  id                      SERIAL PRIMARY KEY,
  lot_id                  INT NOT NULL REFERENCES lots(id) ON DELETE CASCADE,
  source_category_rule_id INT,
  target_profit_rate      NUMERIC(8,2) NOT NULL,
  sell_ratio              NUMERIC(8,2) NOT NULL,
  order_index             INT NOT NULL,
  is_executed             BOOLEAN NOT NULL DEFAULT false,
  executed_at             TIMESTAMPTZ
);
