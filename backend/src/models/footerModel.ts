import db from "../config/db";
import type { RowDataPacket } from "mysql2/promise";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterContent {
  socialLinks: FooterLink[];
  copyrightText: string;
}

interface FooterContentRow extends RowDataPacket {
  social_links: FooterLink[] | string;
  copyright_text: string;
}

function parseJson<T>(value: T | string): T {
  return typeof value === "string" ? JSON.parse(value) as T : value;
}

export async function getFooterContent(): Promise<FooterContent> {
  const [rows] = await db.query<FooterContentRow[]>(
    `SELECT social_links, copyright_text
     FROM footer_content WHERE id = 1`,
  );
  const row = rows[0];
  if (!row) throw new Error("Footer content has not been configured.");

  return {
    socialLinks: parseJson(row.social_links),
    copyrightText: row.copyright_text,
  };
}

export async function updateFooterContent(content: FooterContent): Promise<FooterContent> {
  await db.execute(
    `UPDATE footer_content
     SET social_links = ?, copyright_text = ?
     WHERE id = 1`,
    [
      JSON.stringify(content.socialLinks),
      content.copyrightText,
    ],
  );
  return getFooterContent();
}
