CREATE TABLE stocks (
  id       SERIAL PRIMARY KEY,
  symbol   VARCHAR(20) NOT NULL,
  market   VARCHAR(5) NOT NULL,
  name     TEXT NOT NULL,
  currency VARCHAR(5) NOT NULL,
  UNIQUE(symbol, market)
);
