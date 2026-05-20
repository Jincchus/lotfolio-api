import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { sendOk, sendError } from '../../utils/response';
import { getLotsByUser, getLotById, updateLot, softDeleteLot } from '../../db/queries/lots';

const patchLotSchema = z.object({
  categoryId: z.number().int().positive().nullable().optional(),
  memo: z.string().max(500).nullable().optional(),
});

export const lotRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.get('/', async (request, reply) => {
    const user = request.user as { id: number };
    const query = request.query as Record<string, string>;
    const lots = await getLotsByUser(user.id, {
      stockId: query.stockId ? Number(query.stockId) : undefined,
      categoryId: query.categoryId ? Number(query.categoryId) : undefined,
    });
    sendOk(reply, lots);
  });

  app.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const lot = await getLotById(Number(request.params.id), user.id);
    if (!lot) return sendError(reply, 404, 'NOT_FOUND', 'Lot을 찾을 수 없습니다');
    sendOk(reply, lot);
  });

  app.patch<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const parsed = patchLotSchema.safeParse(request.body);
    if (!parsed.success) return sendError(reply, 400, 'INVALID_INPUT', parsed.error.message);
    const lot = await updateLot(Number(request.params.id), user.id, parsed.data);
    if (!lot) return sendError(reply, 404, 'NOT_FOUND', 'Lot을 찾을 수 없습니다');
    sendOk(reply, lot);
  });

  app.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const deleted = await softDeleteLot(Number(request.params.id), user.id);
    if (!deleted) return sendError(reply, 404, 'NOT_FOUND', 'Lot을 찾을 수 없습니다');
    sendOk(reply, { deleted: true });
  });
};
