import pool from "../config/db";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

export interface CategoryRow extends RowDataPacket {
  id: number;
  name: string;
  slug: string;
  mainCategory: string;
  image: string | null;
  created_at: Date;
  productCount: number;
}

// get categories with product counts
export const getAllCategories = async (): Promise<CategoryRow[]> => {
  const [rows] = await pool.query<CategoryRow[]>(`
    SELECT
      c.id,
      c.name,
      c.slug,
      c.main_category AS mainCategory,
      c.image,
      c.created_at,
      COUNT(p.id) AS productCount
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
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

export interface DeleteResult {
  success: boolean;
  productCount: number;
  message?: string;
}

/**
 * Deletes a sub-category by its ID.
 * If force is false and products exist in the category, prevents deletion.
 */
export const deleteCategoryById = async (
  id: number,
  force: boolean = false
): Promise<DeleteResult> => {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS count FROM products WHERE category_id = ?",
    [id]
  );
  const productCount = Number(rows[0]?.count || 0);

  if (productCount > 0 && !force) {
    return {
      success: false,
      productCount,
      message: `Cannot delete sub-category because ${productCount} product(s) are assigned to it.`,
    };
  }

  if (productCount > 0 && force) {
    // Delete products associated with this category
    await pool.execute("DELETE FROM products WHERE category_id = ?", [id]);
  }

  // Delete size charts linked to this category if any
  try {
    await pool.execute("DELETE FROM size_charts WHERE category_id = ?", [id]);
  } catch {
    // cascade may already handle this
  }

  const [result] = await pool.execute<ResultSetHeader>(
    "DELETE FROM categories WHERE id = ?",
    [id]
  );

  return {
    success: result.affectedRows > 0,
    productCount,
  };
};

/**
 * Deletes an entire main category and all sub-categories under it.
 * If force is false and products exist under the main category, prevents deletion.
 */
export const deleteMainCategoryByName = async (
  mainCategory: string,
  force: boolean = false
): Promise<DeleteResult> => {
  const normalized = mainCategory.trim().toLowerCase();

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(p.id) AS count
     FROM products p
     JOIN categories c ON p.category_id = c.id
     WHERE LOWER(c.main_category) = ?`,
    [normalized]
  );
  const productCount = Number(rows[0]?.count || 0);

  if (productCount > 0 && !force) {
    return {
      success: false,
      productCount,
      message: `Cannot delete main category "${mainCategory}" because ${productCount} product(s) exist under it.`,
    };
  }

  if (productCount > 0 && force) {
    await pool.execute(
      `DELETE p
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE LOWER(c.main_category) = ?`,
      [normalized]
    );
  }

  const [result] = await pool.execute<ResultSetHeader>(
    "DELETE FROM categories WHERE LOWER(main_category) = ?",
    [normalized]
  );

  return {
    success: result.affectedRows > 0,
    productCount,
  };
};
