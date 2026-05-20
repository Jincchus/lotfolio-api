import { pool } from '../../config/db';

export interface HoldingRow {
  symbol: string;
  market: string;
  name: string;
  currency: string;
  total_remaining_qty: string;
  total_investment: string;
  lot_count: string;
}

export async function getHoldingsByUser(userId: number): Promise<HoldingRow[]> {
  const res = await pool.query<HoldingRow>(
    `SELECT
       s.symbol, s.market, s.name, s.currency,
       SUM(l.remaining_quantity) AS total_remaining_qty,
       SUM(l.remaining_quantity * l.purchase_price) AS total_investment,
       COUNT(l.id) AS lot_count
     FROM lots l
     JOIN stocks s ON s.id = l.stock_id
     WHERE l.user_id = $1 AND l.deleted_at IS NULL AND l.remaining_quantity > 0
     GROUP BY s.symbol, s.market, s.name, s.currency
     ORDER BY total_investment DESC`,
    [userId],
  );
  return res.rows;
}

export async function getRealizedPnlByUser(userId: number): Promise<string> {
  const res = await pool.query<{ total: string }>(
    'SELECT COALESCE(SUM(realized_profit), 0)::text AS total FROM sell_histories WHERE user_id = $1',
    [userId],
  );
  return res.rows[0]?.total ?? '0';
}
