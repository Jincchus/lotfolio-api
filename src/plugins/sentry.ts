import * as Sentry from '@sentry/node';
import { env } from '../config/env';

export function initSentry() {
  if (env.SENTRY_DSN) {
    Sentry.init({ dsn: env.SENTRY_DSN, environment: env.NODE_ENV });
  }
}
