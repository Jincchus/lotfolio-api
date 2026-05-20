CREATE TABLE users (
  id                  SERIAL PRIMARY KEY,
  toss_user_key       BIGINT UNIQUE NOT NULL,
  name                TEXT,
  phone               TEXT,
  role                VARCHAR(10) NOT NULL DEFAULT 'user',
  default_category_id INT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
