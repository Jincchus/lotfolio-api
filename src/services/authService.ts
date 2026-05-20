import { randomBytes } from 'crypto';
import type { FastifyInstance } from 'fastify';
import { env } from '../config/env';
import { upsertUser, findUserById } from '../db/queries/users';
import { saveRefreshToken, validateRefreshToken, revokeRefreshToken } from '../db/queries/refreshTokens';
import { decryptAes256Gcm } from '../utils/crypto';
import type { User } from '../types/index';

interface TossTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  id_token?: string;
}

interface TossUserInfo {
  sub: string;
  name?: string;
  phone_number?: string;
}

async function fetchTossTokens(code: string): Promise<TossTokenResponse> {
  // dynamic import: cert 파일이 없어도 앱 시작은 가능, 실제 로그인 시에만 에러
  const { createMtlsAgent } = await import('../plugins/mtls');
  const agent = createMtlsAgent();

  const res = await fetch(`${env.TOSS_OAUTH_BASE_URL}/oauth2/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${Buffer.from(`${env.TOSS_CLIENT_ID}:${env.TOSS_CLIENT_SECRET}`).toString('base64')}`,
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: env.TOSS_REDIRECT_URI,
    }),
    // @ts-expect-error Node.js https.Agent not in fetch types
    agent,
  });

  if (!res.ok) {
    throw new Error(`Toss token exchange failed [${res.status}]: ${await res.text()}`);
  }
  return res.json() as Promise<TossTokenResponse>;
}

async function fetchTossUserInfo(accessToken: string): Promise<TossUserInfo> {
  const { createMtlsAgent } = await import('../plugins/mtls');
  const agent = createMtlsAgent();

  const res = await fetch(`${env.TOSS_OAUTH_BASE_URL}/oauth2/userinfo`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    // @ts-expect-error Node.js https.Agent not in fetch types
    agent,
  });
  if (!res.ok) throw new Error(`Toss userinfo failed [${res.status}]`);
  return res.json() as Promise<TossUserInfo>;
}

function tryDecrypt(value: string | undefined): string | null {
  if (!value) return null;
  try { return decryptAes256Gcm(value); } catch { return value; }
}

function generateToken(): string {
  return randomBytes(48).toString('hex');
}

async function issuePair(
  app: FastifyInstance,
  user: User,
): Promise<{ accessToken: string; refreshToken: string }> {
  const accessToken = app.jwt.sign(
    { id: user.id, role: user.role },
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN },
  );
  const refreshToken = generateToken();
  await saveRefreshToken(
    user.id,
    refreshToken,
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  );
  return { accessToken, refreshToken };
}

export async function loginWithCode(
  app: FastifyInstance,
  code: string,
): Promise<{ user: User; accessToken: string; refreshToken: string }> {
  const tossTokens = await fetchTossTokens(code);
  const userInfo = await fetchTossUserInfo(tossTokens.access_token);

  const user = await upsertUser(
    Number(userInfo.sub),
    tryDecrypt(userInfo.name),
    tryDecrypt(userInfo.phone_number),
  );

  // TODO: 토스증권 API 발급 후 tossTokens(access + refresh)를
  //       user_toss_tokens 테이블에 암호화 저장 (Securities API 프록시용)

  const tokens = await issuePair(app, user);
  return { user, ...tokens };
}

export async function rotateToken(
  app: FastifyInstance,
  oldToken: string,
): Promise<{ user: User; accessToken: string; refreshToken: string } | null> {
  const found = await validateRefreshToken(oldToken);
  if (!found) return null;

  // rotation: 구 토큰 폐기 → 신규 발급
  await revokeRefreshToken(oldToken);

  const user = await findUserById(found.userId);
  if (!user) return null;

  const tokens = await issuePair(app, user);
  return { user, ...tokens };
}

export async function revokeToken(token: string): Promise<void> {
  await revokeRefreshToken(token);
}
