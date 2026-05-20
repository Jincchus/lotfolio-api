import { pool } from '../../config/db';
import type { Order } from '../../types/index';

type OrderRow = {
  id: number;
  user_id: number;
  stock_id: number;
  toss_order_id: string | null;
  order_type: string;
  side: string;
  quantity: string;
  price: string | null;
  status: string;
  filled_quantity: string;
  avg_fill_price: string | null;
  lot_id: number | null;
  idempotency_key: string;
  source: string;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
};

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    userId: row.user_id,
    stockId: row.stock_id,
    tossOrderId: row.toss_order_id,
    orderType: row.order_type as Order['orderType'],
    side: row.side as Order['side'],
    quantity: row.quantity,
    price: row.price,
    status: row.status as Order['status'],
    filledQuantity: row.filled_quantity,
    avgFillPrice: row.avg_fill_price,
    lotId: row.lot_id,
    idempotencyKey: row.idempotency_key,
    source: row.source as Order['source'],
    errorMessage: row.error_message,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export async function getPendingOrders(userId: number): Promise<Order[]> {
  const res = await pool.query<OrderRow>(
    `SELECT * FROM orders WHERE user_id = $1 AND status IN ('REQUESTING','PENDING','PARTIAL') ORDER BY created_at DESC`,
    [userId],
  );
  return res.rows.map(toOrder);
}

export async function getOrderById(id: number, userId: number): Promise<Order | null> {
  const res = await pool.query<OrderRow>(
    'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
    [id, userId],
  );
  return res.rows[0] ? toOrder(res.rows[0]) : null;
}

export async function createOrder(params: {
  userId: number;
  stockId: number;
  orderType: string;
  side: string;
  quantity: string;
  price: string | null;
  idempotencyKey: string;
  source?: string;
}): Promise<Order> {
  const res = await pool.query<OrderRow>(
    `INSERT INTO orders (user_id, stock_id, order_type, side, quantity, price, idempotency_key, source)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [params.userId, params.stockId, params.orderType, params.side, params.quantity, params.price, params.idempotencyKey, params.source ?? 'APP'],
  );
  return toOrder(res.rows[0]);
}

export async function updateOrderStatus(id: number, status: string, extra?: { tossOrderId?: string; filledQuantity?: string; avgFillPrice?: string; lotId?: number; errorMessage?: string }): Promise<void> {
  const sets = ['status = $2', 'updated_at = now()'];
  const params: unknown[] = [id, status];
  if (extra?.tossOrderId) { sets.push(`toss_order_id = $${params.push(extra.tossOrderId)}`); }
  if (extra?.filledQuantity) { sets.push(`filled_quantity = $${params.push(extra.filledQuantity)}`); }
  if (extra?.avgFillPrice) { sets.push(`avg_fill_price = $${params.push(extra.avgFillPrice)}`); }
  if (extra?.lotId) { sets.push(`lot_id = $${params.push(extra.lotId)}`); }
  if (extra?.errorMessage) { sets.push(`error_message = $${params.push(extra.errorMessage)}`); }
  await pool.query(`UPDATE orders SET ${sets.join(', ')} WHERE id = $1`, params);
}
