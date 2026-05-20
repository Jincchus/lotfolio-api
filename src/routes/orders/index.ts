import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { sendOk, sendError } from '../../utils/response';
import { getPendingOrders, getOrderById } from '../../db/queries/orders';

const buySchema = z.object({
  symbol: z.string().min(1),
  market: z.enum(['KR', 'US']),
  orderType: z.enum(['LIMIT', 'MARKET']),
  quantity: z.number().positive(),
  price: z.number().positive().optional(),
  idempotency_key: z.string().uuid(),
});

const sellSchema = buySchema.extend({
  lotId: z.number().int().positive().optional(),
});

export const orderRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.get('/pending', async (request, reply) => {
    const user = request.user as { id: number };
    const orders = await getPendingOrders(user.id);
    sendOk(reply, orders);
  });

  app.get<{ Params: { id: string } }>('/status/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const order = await getOrderById(Number(request.params.id), user.id);
    if (!order) return sendError(reply, 404, 'NOT_FOUND', '주문을 찾을 수 없습니다');
    sendOk(reply, order);
  });

  app.post('/buy', async (request, reply) => {
    const parsed = buySchema.safeParse(request.body);
    if (!parsed.success) return sendError(reply, 400, 'INVALID_INPUT', parsed.error.message);
    // TODO: orderService.buy(user.id, parsed.data)
    sendError(reply, 501, 'NOT_IMPLEMENTED', '구현 예정');
  });

  app.post('/sell', async (request, reply) => {
    const parsed = sellSchema.safeParse(request.body);
    if (!parsed.success) return sendError(reply, 400, 'INVALID_INPUT', parsed.error.message);
    // TODO: orderService.sell(user.id, parsed.data)
    sendError(reply, 501, 'NOT_IMPLEMENTED', '구현 예정');
  });

  app.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    // TODO: orderService.cancel(user.id, id)
    sendError(reply, 501, 'NOT_IMPLEMENTED', '구현 예정');
  });
};
