import type { FastifyPluginAsync } from 'fastify';
import { sendOk } from '../../utils/response';
import { pool } from '../../config/db';

export const notificationRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.get('/', async (request, reply) => {
    const user = request.user as { id: number };
    const query = request.query as { unread?: string; page?: string };
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = 20;
    const offset = (page - 1) * limit;
    const where = query.unread === 'true' ? 'AND is_read = false' : '';
    const res = await pool.query(
      `SELECT * FROM notification_history WHERE user_id = $1 ${where} ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
      [user.id, limit, offset],
    );
    sendOk(reply, { items: res.rows, page, limit });
  });

  app.patch<{ Params: { id: string } }>('/:id/read', async (request, reply) => {
    const user = request.user as { id: number };
    await pool.query(
      'UPDATE notification_history SET is_read = true WHERE id = $1 AND user_id = $2',
      [Number(request.params.id), user.id],
    );
    sendOk(reply, { read: true });
  });

  app.patch('/read-all', async (request, reply) => {
    const user = request.user as { id: number };
    await pool.query('UPDATE notification_history SET is_read = true WHERE user_id = $1', [user.id]);
    sendOk(reply, { read: true });
  });

  app.post('/subscribe', async (_request, reply) => {
    // TODO: VAPID web-push 구독 저장
    sendOk(reply, { subscribed: true });
  });
};
