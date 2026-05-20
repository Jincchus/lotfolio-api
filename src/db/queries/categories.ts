import { pool } from '../../config/db';
import type { Category, CategoryRule } from '../../types/index';

type CategoryRow = {
  id: number;
  user_id: number;
  name: string;
  created_at: Date;
};

type CategoryRuleRow = {
  id: number;
  category_id: number;
  target_profit_rate: string;
  sell_ratio: string;
  order_index: number;
};

function toCategory(row: CategoryRow): Category {
  return { id: row.id, userId: row.user_id, name: row.name, createdAt: row.created_at.toISOString() };
}

function toCategoryRule(row: CategoryRuleRow): CategoryRule {
  return { id: row.id, categoryId: row.category_id, targetProfitRate: row.target_profit_rate, sellRatio: row.sell_ratio, orderIndex: row.order_index };
}

export async function getCategoriesByUser(userId: number): Promise<Category[]> {
  const res = await pool.query<CategoryRow>('SELECT * FROM categories WHERE user_id = $1 ORDER BY created_at', [userId]);
  return res.rows.map(toCategory);
}

export async function createCategory(userId: number, name: string): Promise<Category> {
  const res = await pool.query<CategoryRow>(
    'INSERT INTO categories (user_id, name) VALUES ($1, $2) RETURNING *',
    [userId, name],
  );
  return toCategory(res.rows[0]);
}

export async function updateCategory(id: number, userId: number, name: string): Promise<Category | null> {
  const res = await pool.query<CategoryRow>(
    'UPDATE categories SET name = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
    [name, id, userId],
  );
  return res.rows[0] ? toCategory(res.rows[0]) : null;
}

export async function deleteCategory(id: number, userId: number): Promise<boolean> {
  const res = await pool.query(
    'DELETE FROM categories WHERE id = $1 AND user_id = $2',
    [id, userId],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function getRulesByCategory(categoryId: number): Promise<CategoryRule[]> {
  const res = await pool.query<CategoryRuleRow>(
    'SELECT * FROM category_rules WHERE category_id = $1 ORDER BY order_index',
    [categoryId],
  );
  return res.rows.map(toCategoryRule);
}

export async function createCategoryRule(categoryId: number, targetProfitRate: string, sellRatio: string, orderIndex: number): Promise<CategoryRule> {
  const res = await pool.query<CategoryRuleRow>(
    'INSERT INTO category_rules (category_id, target_profit_rate, sell_ratio, order_index) VALUES ($1, $2, $3, $4) RETURNING *',
    [categoryId, targetProfitRate, sellRatio, orderIndex],
  );
  return toCategoryRule(res.rows[0]);
}
