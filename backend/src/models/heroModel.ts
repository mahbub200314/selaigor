
import { RowDataPacket } from "mysql2";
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
}

export const getActiveHeroSlides = async (): Promise<HeroSlide[]> => {
  const sql = `
    SELECT
      id,
      category,
      title,
      description,
      image_url,
      button_text,
      button_link,
      sort_order
    FROM hero_slides
    WHERE is_active = TRUE
    ORDER BY sort_order ASC, id ASC
    LIMIT 3
  `;

  const [rows] = await db.query<HeroSlide[]>(sql);

  return rows;
};