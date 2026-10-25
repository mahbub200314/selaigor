
import { type ResultSetHeader, type RowDataPacket } from "mysql2";
import db from "../config/db";

interface HeroSlide extends RowDataPacket {
  id: number;
  category: string | null;
  title: string;
  description: string | null;
  image_url: string;
  button_text: string | null;
  button_link: string | null;
  sort_order: number;
  is_active: number;
}

export interface HeroSlideInput {
  category: string;
  title: string;
  description: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
  sortOrder: number;
  isActive: boolean;
}

const heroSlideFields = `
  id,
  category,
  title,
  description,
  image_url,
  button_text,
  button_link,
  sort_order,
  is_active
`;

export const getActiveHeroSlides = async (): Promise<HeroSlide[]> => {
  const sql = `
    SELECT ${heroSlideFields}
    FROM hero_slides
    WHERE is_active = TRUE
    ORDER BY sort_order ASC, id ASC
    LIMIT 3
  `;

  const [rows] = await db.query<HeroSlide[]>(sql);

  return rows;
};

export const getAllHeroSlides = async (): Promise<HeroSlide[]> => {
  const [rows] = await db.query<HeroSlide[]>(
    `SELECT ${heroSlideFields} FROM hero_slides ORDER BY sort_order ASC, id ASC`,
  );

  return rows;
};

export const createHeroSlide = async (slide: HeroSlideInput): Promise<number> => {
  const [result] = await db.query<ResultSetHeader>(
    `INSERT INTO hero_slides
      (category, title, description, image_url, button_text, button_link, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slide.category,
      slide.title,
      slide.description,
      slide.imageUrl,
      slide.buttonText,
      slide.buttonLink,
      slide.sortOrder,
      slide.isActive,
    ],
  );

  return result.insertId;
};

export const updateHeroSlide = async (
  id: number,
  slide: HeroSlideInput,
): Promise<boolean> => {
  const [result] = await db.query<ResultSetHeader>(
    `UPDATE hero_slides
     SET category = ?, title = ?, description = ?, image_url = ?, button_text = ?,
         button_link = ?, sort_order = ?, is_active = ?
     WHERE id = ?`,
    [
      slide.category,
      slide.title,
      slide.description,
      slide.imageUrl,
      slide.buttonText,
      slide.buttonLink,
      slide.sortOrder,
      slide.isActive,
      id,
    ],
  );

  if (result.affectedRows > 0) return true;

  const [rows] = await db.query<HeroSlide[]>(
    "SELECT id FROM hero_slides WHERE id = ?",
    [id],
  );
  return rows.length > 0;
};

export const deleteHeroSlide = async (id: number): Promise<boolean> => {
  const [result] = await db.query<ResultSetHeader>(
    "DELETE FROM hero_slides WHERE id = ?",
    [id],
  );
  return result.affectedRows > 0;
};