import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { sendOk, sendCreated, sendError } from '../../utils/response';
import {
  getCategoriesByUser, createCategory, updateCategory, deleteCategory,
  getRulesByCategory, createCategoryRule,
} from '../../db/queries/categories';

const categorySchema = z.object({ name: z.string().min(1).max(100) });
const ruleSchema = z.object({
  targetProfitRate: z.string().regex(/^\d+(\.\d{1,2})?$/),
  sellRatio: z.string().regex(/^\d+(\.\d{1,2})?$/),
  orderIndex: z.number().int().min(0),
});

export const categoryRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.get('/', async (request, reply) => {
    const user = request.user as { id: number };
    sendOk(reply, await getCategoriesByUser(user.id));
  });

  app.post('/', async (request, reply) => {
    const user = request.user as { id: number };
    const parsed = categorySchema.safeParse(request.body);
    if (!parsed.success) return sendError(reply, 400, 'INVALID_INPUT', parsed.error.message);
    sendCreated(reply, await createCategory(user.id, parsed.data.name));
  });

  app.patch<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const parsed = categorySchema.safeParse(request.body);
    if (!parsed.success) return sendError(reply, 400, 'INVALID_INPUT', parsed.error.message);
    const cat = await updateCategory(Number(request.params.id), user.id, parsed.data.name);
    if (!cat) return sendError(reply, 404, 'NOT_FOUND', '카테고리를 찾을 수 없습니다');
    sendOk(reply, cat);
  });

  app.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const user = request.user as { id: number };
    const deleted = await deleteCategory(Number(request.params.id), user.id);
    if (!deleted) return sendError(reply, 404, 'NOT_FOUND', '카테고리를 찾을 수 없습니다');
    sendOk(reply, { deleted: true });
  });

  app.get<{ Params: { id: string } }>('/:id/rules', async (request, reply) => {
    sendOk(reply, await getRulesByCategory(Number(request.params.id)));
  });

  app.post<{ Params: { id: string } }>('/:id/rules', async (request, reply) => {
    const parsed = ruleSchema.safeParse(request.body);
    if (!parsed.success) return sendError(reply, 400, 'INVALID_INPUT', parsed.error.message);
    const rule = await createCategoryRule(Number(request.params.id), parsed.data.targetProfitRate, parsed.data.sellRatio, parsed.data.orderIndex);
    sendCreated(reply, rule);
  });
};
