import type { FastifyPluginAsync } from 'fastify';
import { sendOk } from '../../utils/response';

export const syncRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.post('/trades', async (_request, reply) => {
    // TODO: syncService.syncTrades(user.id)
    sendOk(reply, { synced: true });
  });
};
