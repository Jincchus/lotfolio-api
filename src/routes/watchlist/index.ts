import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { sendOk, sendCreated, sendError } from '../../utils/response';
import { pool } from '../../config/db';

const addSchema = z.object({ symbol: z.string().min(1), market: z.enum(['KR', 'US']) });

export const watchlistRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.get('/', async (request, reply) => {
    const user = request.user as { id: number };
    const res = await pool.query(
      `SELECT w.id, s.symbol, s.market, s.name, s.currency, w.created_at
       FROM watchlist w JOIN stocks s ON s.id = w.stock_id
       WHERE w.user_id = $1 ORDER BY w.created_at DESC`,
      [user.id],
    );
    sendOk(reply, res.rows);
  });

  app.post('/', async (request, reply) => {
    const user = request.user as { id: number };
    const parsed = addSchema.safeParse(request.body);
    if (!parsed.success) return sendError(reply, 400, 'INVALID_INPUT', parsed.error.message);
    const stock = await pool.query('SELECT id FROM stocks WHERE symbol = $1 AND market = $2', [parsed.data.symbol, parsed.data.market]);
    if (stock.rowCount === 0) return sendError(reply, 404, 'NOT_FOUND', '종목을 찾을 수 없습니다');
    const res = await pool.query(
      'INSERT INTO watchlist (user_id, stock_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING *',
      [user.id, stock.rows[0].id],
    );
    sendCreated(reply, res.rows[0]);
  });

  app.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const res = await pool.query('DELETE FROM watchlist WHERE id = $1 AND user_id = $2', [Number(request.params.id), user.id]);
    if ((res.rowCount ?? 0) === 0) return sendError(reply, 404, 'NOT_FOUND', '관심종목을 찾을 수 없습니다');
    sendOk(reply, { deleted: true });
  });
};
