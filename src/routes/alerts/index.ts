import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { sendOk, sendCreated, sendError } from '../../utils/response';
import { pool } from '../../config/db';

const createAlertSchema = z.object({
  symbol: z.string().min(1),
  market: z.enum(['KR', 'US']),
  alertType: z.enum(['ABOVE', 'BELOW', 'PROFIT_RATE']),
  targetValue: z.number(),
});

export const alertRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.get('/', async (request, reply) => {
    const user = request.user as { id: number };
    const res = await pool.query(
      `SELECT pa.*, s.symbol, s.market, s.name FROM price_alerts pa
       JOIN stocks s ON s.id = pa.stock_id
       WHERE pa.user_id = $1 ORDER BY pa.created_at DESC`,
      [user.id],
    );
    sendOk(reply, res.rows);
  });

  app.post('/', async (request, reply) => {
    const user = request.user as { id: number };
    const parsed = createAlertSchema.safeParse(request.body);
    if (!parsed.success) return sendError(reply, 400, 'INVALID_INPUT', parsed.error.message);
    const stock = await pool.query('SELECT id FROM stocks WHERE symbol = $1 AND market = $2', [parsed.data.symbol, parsed.data.market]);
    if (stock.rowCount === 0) return sendError(reply, 404, 'NOT_FOUND', '종목을 찾을 수 없습니다');
    const res = await pool.query(
      `INSERT INTO price_alerts (user_id, stock_id, alert_type, target_value) VALUES ($1, $2, $3, $4) RETURNING *`,
      [user.id, stock.rows[0].id, parsed.data.alertType, parsed.data.targetValue],
    );
    sendCreated(reply, res.rows[0]);
  });

  app.patch<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const body = request.body as { isActive?: boolean; targetValue?: number };
    const sets: string[] = [];
    const params: unknown[] = [];
    if (typeof body.isActive === 'boolean') sets.push(`is_active = $${params.push(body.isActive)}`);
    if (typeof body.targetValue === 'number') sets.push(`target_value = $${params.push(body.targetValue)}`);
    if (sets.length === 0) return sendError(reply, 400, 'INVALID_INPUT', '수정할 항목 없음');
    params.push(Number(request.params.id), user.id);
    const res = await pool.query(
      `UPDATE price_alerts SET ${sets.join(', ')} WHERE id = $${params.length - 1} AND user_id = $${params.length} RETURNING *`,
      params,
    );
    if ((res.rowCount ?? 0) === 0) return sendError(reply, 404, 'NOT_FOUND', '알림을 찾을 수 없습니다');
    sendOk(reply, res.rows[0]);
  });

  app.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const res = await pool.query('DELETE FROM price_alerts WHERE id = $1 AND user_id = $2', [Number(request.params.id), user.id]);
    if ((res.rowCount ?? 0) === 0) return sendError(reply, 404, 'NOT_FOUND', '알림을 찾을 수 없습니다');
    sendOk(reply, { deleted: true });
  });
};
