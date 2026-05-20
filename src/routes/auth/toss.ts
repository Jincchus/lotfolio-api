import type { FastifyPluginAsync } from 'fastify';
import { env } from '../../config/env';
import { findUserById } from '../../db/queries/users';
import { sendOk, sendError } from '../../utils/response';
import { loginWithCode, rotateToken, revokeToken } from '../../services/authService';

const COOKIE_NAME = 'refresh_token';

const cookieOpts = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 30 * 24 * 60 * 60, // 30일 (초 단위)
};

export const authRoutes: FastifyPluginAsync = async (app) => {
  // GET /api/auth/toss — 토스 OAuth 페이지로 리다이렉트
  app.get('/toss', async (_req, reply) => {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: env.TOSS_CLIENT_ID,
      redirect_uri: env.TOSS_REDIRECT_URI,
      scope: 'openid profile',
      // TODO: 증권 API 발급 후 scope에 증권 권한 추가
    });
    void reply.redirect(`${env.TOSS_OAUTH_BASE_URL}/oauth2/authorize?${params}`);
  });

  // GET /api/auth/toss/callback — 코드 교환 → refreshToken 쿠키 세팅 → 프론트 /callback 리다이렉트
  app.get<{ Querystring: { code?: string; error?: string } }>(
    '/toss/callback',
    async (request, reply) => {
      const { code, error } = request.query;

      if (error || !code) {
        void reply.redirect(`${env.FRONTEND_URL}/login?error=oauth_denied`);
        return;
      }

      try {
        const { refreshToken } = await loginWithCode(app, code);
        void reply
          .setCookie(COOKIE_NAME, refreshToken, cookieOpts)
          .redirect(`${env.FRONTEND_URL}/callback`);
      } catch (err) {
        app.log.error(err, 'Toss OAuth callback failed');
        void reply.redirect(`${env.FRONTEND_URL}/login?error=auth_failed`);
      }
    },
  );

  // POST /api/auth/refresh — refresh token rotation, accessToken 반환 (인증 불필요)
  app.post('/refresh', async (request, reply) => {
    const oldToken = request.cookies[COOKIE_NAME];
    if (!oldToken) return sendError(reply, 401, 'NO_REFRESH_TOKEN', '로그인이 필요합니다');

    const result = await rotateToken(app, oldToken);
    if (!result) {
      void reply.clearCookie(COOKIE_NAME, { path: '/' });
      return sendError(reply, 401, 'INVALID_REFRESH_TOKEN', '세션이 만료되었습니다');
    }

    void reply.setCookie(COOKIE_NAME, result.refreshToken, cookieOpts);
    sendOk(reply, { accessToken: result.accessToken, user: result.user });
  });

  // GET /api/auth/me — 내 사용자 정보 (JWT 필요)
  app.get('/me', {
    onRequest: async (req) => { await req.jwtVerify(); },
  }, async (request, reply) => {
    const user = await findUserById(request.user.id);
    if (!user) return sendError(reply, 404, 'USER_NOT_FOUND', '사용자를 찾을 수 없습니다');
    sendOk(reply, user);
  });

  // DELETE /api/auth/logout — refreshToken 폐기 + 쿠키 삭제
  app.delete('/logout', async (request, reply) => {
    const token = request.cookies[COOKIE_NAME];
    if (token) await revokeToken(token);
    void reply.clearCookie(COOKIE_NAME, { path: '/' });
    sendOk(reply, { loggedOut: true });
  });
};
