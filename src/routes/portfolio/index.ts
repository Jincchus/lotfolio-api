import type { FastifyPluginAsync } from 'fastify';
import { sendOk } from '../../utils/response';
import { getHoldingsByUser, getRealizedPnlByUser } from '../../db/queries/portfolio';

export const portfolioRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.get('/summary', async (request, reply) => {
    const user = request.user as { id: number };
    const [holdings, realizedPnl] = await Promise.all([
      getHoldingsByUser(user.id),
      getRealizedPnlByUser(user.id),
    ]);
    // TODO: 현재가 조회 후 미실현 손익 계산
    sendOk(reply, { holdings, realizedPnl });
  });

  app.get('/holdings', async (request, reply) => {
    const user = request.user as { id: number };
    const holdings = await getHoldingsByUser(user.id);
    sendOk(reply, holdings);
  });

  app.get('/lots', async (_request, reply) => {
    // TODO: lotService.getPortfolioLots(user.id)
    sendOk(reply, []);
  });
};
