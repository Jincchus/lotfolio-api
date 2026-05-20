import { pool } from '../../config/db';
import type { Lot } from '../../types/index';

type LotRow = {
  id: number;
  user_id: number;
  stock_id: number;
  initial_quantity: string;
  remaining_quantity: string;
  purchase_price: string;
  purchased_at: Date;
  exchange_rate_at_purchase: string | null;
  category_id: number | null;
  source: string;
  memo: string | null;
  needs_review: boolean;
  deleted_at: Date | null;
  created_at: Date;
};

function toLot(row: LotRow): Lot {
  return {
    id: row.id,
    userId: row.user_id,
    stockId: row.stock_id,
    initialQuantity: row.initial_quantity,
    remainingQuantity: row.remaining_quantity,
    purchasePrice: row.purchase_price,
    purchasedAt: row.purchased_at.toISOString(),
    exchangeRateAtPurchase: row.exchange_rate_at_purchase,
    categoryId: row.category_id,
    source: row.source as Lot['source'],
    memo: row.memo,
    needsReview: row.needs_review,
    deletedAt: row.deleted_at ? row.deleted_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  };
}

export async function getLotsByUser(userId: number, filters?: { stockId?: number; categoryId?: number }): Promise<Lot[]> {
  const params: unknown[] = [userId];
  let where = 'WHERE l.user_id = $1 AND l.deleted_at IS NULL';
  if (filters?.stockId) { where += ` AND l.stock_id = $${params.push(filters.stockId)}`; }
  if (filters?.categoryId) { where += ` AND l.category_id = $${params.push(filters.categoryId)}`; }
  const res = await pool.query<LotRow>(`SELECT * FROM lots l ${where} ORDER BY l.created_at DESC`, params);
  return res.rows.map(toLot);
}

export async function getLotById(id: number, userId: number): Promise<Lot | null> {
  const res = await pool.query<LotRow>(
    'SELECT * FROM lots WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [id, userId],
  );
  return res.rows[0] ? toLot(res.rows[0]) : null;
}

export async function updateLot(id: number, userId: number, updates: { categoryId?: number | null; memo?: string | null }): Promise<Lot | null> {
  const sets: string[] = [];
  const params: unknown[] = [];
  if ('categoryId' in updates) { sets.push(`category_id = $${params.push(updates.categoryId)}`); }
  if ('memo' in updates) { sets.push(`memo = $${params.push(updates.memo)}`); }
  if (sets.length === 0) return getLotById(id, userId);
  params.push(id, userId);
  const res = await pool.query<LotRow>(
    `UPDATE lots SET ${sets.join(', ')} WHERE id = $${params.length - 1} AND user_id = $${params.length} AND deleted_at IS NULL RETURNING *`,
    params,
  );
  return res.rows[0] ? toLot(res.rows[0]) : null;
}

export async function softDeleteLot(id: number, userId: number): Promise<boolean> {
  const res = await pool.query(
    'UPDATE lots SET deleted_at = now() WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [id, userId],
  );
  return (res.rowCount ?? 0) > 0;
}
