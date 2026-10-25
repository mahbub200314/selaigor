import pool from "../config/db";
import type { ResultSetHeader } from "mysql2/promise";

// get categories....
export const getAllCategories = async () => {
  const [rows] = await pool.query(`
    SELECT
      id,
      name,
      slug,
      main_category AS mainCategory,
      image,
      created_at
    FROM categories
    ORDER BY created_at DESC
  `);

  return rows;
};

export interface NewCategory {
  name: string;
  slug: string;
  mainCategory: string;
}

export const createCategory = async (category: NewCategory): Promise<number> => {
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO categories (name, slug, main_category)
     VALUES (?, ?, ?)`,
    [category.name, category.slug, category.mainCategory],
  );

  return result.insertId;
};