import 'dotenv/config';
import { buildApp } from './app';
import { env } from './config/env';

async function main() {
  const app = await buildApp();
  await app.listen({ port: env.API_PORT, host: '0.0.0.0' });
  app.log.info(`Lotfolio API listening on port ${env.API_PORT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
