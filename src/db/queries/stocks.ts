import { pool } from '../../config/db';
import type { Stock } from '../../types/index';

type StockRow = {
  id: number;
  symbol: string;
  market: string;
  name: string;
  currency: string;
};

function toStock(row: StockRow): Stock {
  return {
    id: row.id,
    symbol: row.symbol,
    market: row.market as Stock['market'],
    name: row.name,
    currency: row.currency as Stock['currency'],
  };
}

export async function findOrCreateStock(symbol: string, market: string, name: string, currency: string): Promise<Stock> {
  const res = await pool.query<StockRow>(
    `INSERT INTO stocks (symbol, market, name, currency)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (symbol, market) DO UPDATE SET name = EXCLUDED.name
     RETURNING *`,
    [symbol, market, name, currency],
  );
  return toStock(res.rows[0]);
}

export async function getStockBySymbol(symbol: string, market: string): Promise<Stock | null> {
  const res = await pool.query<StockRow>(
    'SELECT * FROM stocks WHERE symbol = $1 AND market = $2',
    [symbol, market],
  );
  return res.rows[0] ? toStock(res.rows[0]) : null;
}

export async function searchStocks(q: string, limit = 20): Promise<Stock[]> {
  const res = await pool.query<StockRow>(
    `SELECT * FROM stocks WHERE name ILIKE $1 OR symbol ILIKE $1 ORDER BY name LIMIT $2`,
    [`%${q}%`, limit],
  );
  return res.rows.map(toStock);
}
