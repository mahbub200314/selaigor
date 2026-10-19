import pool from "../config/db";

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