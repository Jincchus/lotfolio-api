import { z } from 'zod';

const schema = z.object({
  POSTGRES_HOST: z.string().default('localhost'),
  POSTGRES_PORT: z.coerce.number().default(5432),
  POSTGRES_DB: z.string(),
  POSTGRES_USER: z.string(),
  POSTGRES_PASSWORD: z.string(),

  API_PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  JWT_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),

  TOSS_CLIENT_ID: z.string(),
  TOSS_CLIENT_SECRET: z.string(),
  TOSS_REDIRECT_URI: z.string().url(),
  TOSS_OAUTH_BASE_URL: z.string().url(),
  TOSS_API_BASE_URL: z.string().url(),

  MTLS_CERT_PATH: z.string(),
  MTLS_KEY_PATH: z.string(),
  MTLS_CA_PATH: z.string(),

  TOSS_USER_ENCRYPTION_KEY: z.string(),

  COOKIE_SECRET: z.string().min(32),
  COOKIE_DOMAIN: z.string(),
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),

  VAPID_PUBLIC_KEY: z.string(),
  VAPID_PRIVATE_KEY: z.string(),
  VAPID_SUBJECT: z.string(),

  YAHOO_FINANCE_ENABLED: z.string().transform((v) => v === 'true').default('false'),

  SENTRY_DSN: z.string().optional(),
});

export const env = schema.parse(process.env);
export type Env = z.infer<typeof schema>;
