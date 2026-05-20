CREATE TABLE category_rules (
  id                 SERIAL PRIMARY KEY,
  category_id        INT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  target_profit_rate NUMERIC(8,2) NOT NULL,
  sell_ratio         NUMERIC(8,2) NOT NULL,
  order_index        INT NOT NULL
);

ALTER TABLE position_rules
  ADD CONSTRAINT position_rules_source_category_rule_id_fkey
  FOREIGN KEY (source_category_rule_id) REFERENCES category_rules(id) ON DELETE SET NULL;
