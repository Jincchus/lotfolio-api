import Fastify from 'fastify';
import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import fastifyRateLimit from '@fastify/rate-limit';
import { env } from './config/env';

export async function buildApp() {
  const app = Fastify({ logger: env.NODE_ENV !== 'test' });

  await app.register(fastifyCors, {
    origin: env.NODE_ENV === 'development' ? true : [`https://${env.COOKIE_DOMAIN}`],
    credentials: true,
  });
  await app.register(fastifyCookie, { secret: env.COOKIE_SECRET });
  await app.register(fastifyJwt, { secret: env.JWT_SECRET });
  await app.register(fastifyRateLimit, { max: 100, timeWindow: '1 minute' });

  // Auth
  const { authRoutes } = await import('./routes/auth/toss');
  await app.register(authRoutes, { prefix: '/api/auth' });

  // Orders
  const { orderRoutes } = await import('./routes/orders/index');
  await app.register(orderRoutes, { prefix: '/api/orders' });

  // Lots
  const { lotRoutes } = await import('./routes/lots/index');
  await app.register(lotRoutes, { prefix: '/api/lots' });

  // Portfolio
  const { portfolioRoutes } = await import('./routes/portfolio/index');
  await app.register(portfolioRoutes, { prefix: '/api/portfolio' });

  // Stocks
  const { stockRoutes } = await import('./routes/stocks/index');
  await app.register(stockRoutes, { prefix: '/api/stocks' });

  // Categories
  const { categoryRoutes } = await import('./routes/categories/index');
  await app.register(categoryRoutes, { prefix: '/api/categories' });

  // Watchlist
  const { watchlistRoutes } = await import('./routes/watchlist/index');
  await app.register(watchlistRoutes, { prefix: '/api/watchlist' });

  // Alerts
  const { alertRoutes } = await import('./routes/alerts/index');
  await app.register(alertRoutes, { prefix: '/api/alerts' });

  // Notifications
  const { notificationRoutes } = await import('./routes/notifications/index');
  await app.register(notificationRoutes, { prefix: '/api/notifications' });

  // Sync
  const { syncRoutes } = await import('./routes/sync/index');
  await app.register(syncRoutes, { prefix: '/api/sync' });

  // Health check
  app.get('/health', async () => ({ ok: true }));

  return app;
}
