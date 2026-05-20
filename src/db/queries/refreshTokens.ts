import { createHash } from 'crypto';
import { pool } from '../../config/db';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function saveRefreshToken(userId: number, token: string, expiresAt: Date): Promise<void> {
  await pool.query(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
    [userId, hashToken(token), expiresAt],
  );
}

export async function validateRefreshToken(token: string): Promise<{ userId: number } | null> {
  const res = await pool.query<{ user_id: number }>(
    `SELECT user_id FROM refresh_tokens
     WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()`,
    [hashToken(token)],
  );
  return res.rows[0] ? { userId: res.rows[0].user_id } : null;
}

export async function revokeRefreshToken(token: string): Promise<void> {
  await pool.query(
    'UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1',
    [hashToken(token)],
  );
}

export async function revokeAllUserTokens(userId: number): Promise<void> {
  await pool.query(
    'UPDATE refresh_tokens SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL',
    [userId],
  );
}
