import type { FastifyPluginAsync } from 'fastify';
import { sendOk, sendError } from '../../utils/response';
import { searchStocks, getStockBySymbol } from '../../db/queries/stocks';

export const stockRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => { await request.jwtVerify(); });

  app.get('/search', async (request, reply) => {
    const query = request.query as { q?: string };
    if (!query.q || query.q.trim().length === 0) return sendError(reply, 400, 'INVALID_INPUT', 'q 파라미터 필요');
    const stocks = await searchStocks(query.q.trim());
    sendOk(reply, stocks);
  });

  app.get<{ Params: { market: string; symbol: string } }>('/:market/:symbol/quote', async (request, reply) => {
    const { market, symbol } = request.params;
    const stock = await getStockBySymbol(symbol, market);
    if (!stock) return sendError(reply, 404, 'NOT_FOUND', '종목을 찾을 수 없습니다');
    // TODO: tossApi 현재가 조회 + price_snapshots 캐시
    sendOk(reply, { stock, currentPrice: null, changeRate: null });
  });

  app.get<{ Params: { market: string; symbol: string } }>('/:market/:symbol/chart', async (_request, reply) => {
    // TODO: tossApi 차트 데이터 조회
    sendOk(reply, []);
  });
};
