import { pool } from '../config/db';

export async function checkIdempotency(key: string): Promise<boolean> {
  const res = await pool.query<{ id: string }>(
    'SELECT id FROM idempotency_keys WHERE key = $1',
    [key],
  );
  return res.rowCount !== null && res.rowCount > 0;
}

export async function markIdempotency(key: string): Promise<void> {
  await pool.query(
    'INSERT INTO idempotency_keys (key, created_at) VALUES ($1, NOW()) ON CONFLICT DO NOTHING',
    [key],
  );
}
