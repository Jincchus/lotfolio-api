import { pool } from '../../config/db';
import type { User } from '../../types/index';

type UserRow = {
  id: number;
  toss_user_key: string;
  name: string | null;
  phone: string | null;
  role: string;
  default_category_id: number | null;
  created_at: Date;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    tossUserKey: Number(row.toss_user_key),
    name: row.name,
    phone: row.phone,
    role: row.role as User['role'],
    defaultCategoryId: row.default_category_id,
    createdAt: row.created_at.toISOString(),
  };
}

export async function findUserByTossKey(tossUserKey: number): Promise<User | null> {
  const res = await pool.query<UserRow>(
    'SELECT * FROM users WHERE toss_user_key = $1',
    [tossUserKey],
  );
  return res.rows[0] ? toUser(res.rows[0]) : null;
}

export async function findUserById(id: number): Promise<User | null> {
  const res = await pool.query<UserRow>(
    'SELECT * FROM users WHERE id = $1',
    [id],
  );
  return res.rows[0] ? toUser(res.rows[0]) : null;
}

export async function createUser(tossUserKey: number, name: string | null, phone: string | null): Promise<User> {
  const res = await pool.query<UserRow>(
    'INSERT INTO users (toss_user_key, name, phone) VALUES ($1, $2, $3) RETURNING *',
    [tossUserKey, name, phone],
  );
  return toUser(res.rows[0]);
}

export async function upsertUser(tossUserKey: number, name: string | null, phone: string | null): Promise<User> {
  const res = await pool.query<UserRow>(
    `INSERT INTO users (toss_user_key, name, phone)
     VALUES ($1, $2, $3)
     ON CONFLICT (toss_user_key) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone
     RETURNING *`,
    [tossUserKey, name, phone],
  );
  return toUser(res.rows[0]);
}
