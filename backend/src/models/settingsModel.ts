import db from "../config/db";
import bcrypt from "bcrypt";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

const SALT_ROUNDS = 12;

export interface SiteSettingsRow extends RowDataPacket {
  setting_key: string;
  setting_value: string;
  updated_at: Date;
}

export interface ManagerUserRow extends RowDataPacket {
  id: number;
  name: string;
  phone: string;
  email: string;
  plain_password: string | null;
  role: "customer" | "manager" | "admin";
  profile_image: string | null;
  created_at: Date;
  updated_at: Date;
}

let tableChecked = false;

/**
 * Ensures site_settings table and plain_password column exist safely.
 */
export async function ensureSettingsTableAndColumns(): Promise<void> {
  if (tableChecked) return;
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        setting_key VARCHAR(50) NOT NULL PRIMARY KEY,
        setting_value TEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await db.query(`
      INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
      ('logo_url', '/selaigor1.png'),
      ('site_name', 'Selaigor'),
      ('manager_permissions', '["dashboard","orders","products","categories","size_guide","delivery_areas"]')
    `);

    const [columns] = await db.query<RowDataPacket[]>(
      "SHOW COLUMNS FROM users LIKE 'plain_password'"
    );
    if (columns.length === 0) {
      await db.query(
        "ALTER TABLE users ADD COLUMN plain_password VARCHAR(255) NULL AFTER password_hash"
      );
    }
    tableChecked = true;
  } catch (error) {
    console.error("Failed to initialize settings schema:", error);
  }
}

/**
 * Retrieves all site settings as a key-value record
 */
export async function getAllSiteSettings(): Promise<Record<string, string>> {
  await ensureSettingsTableAndColumns();
  const [rows] = await db.query<SiteSettingsRow[]>(
    "SELECT setting_key, setting_value FROM site_settings"
  );
  const settings: Record<string, string> = {
    logo_url: "/selaigor1.png",
    site_name: "Selaigor",
    manager_permissions: JSON.stringify(["dashboard", "orders", "products", "categories", "size_guide", "delivery_areas"]),
  };
  for (const row of rows) {
    settings[row.setting_key] = row.setting_value;
  }
  return settings;
}

/**
 * Upserts a setting value
 */
export async function setSiteSetting(key: string, value: string): Promise<void> {
  await ensureSettingsTableAndColumns();
  await db.query(
    `INSERT INTO site_settings (setting_key, setting_value)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    [key, value]
  );
}

/**
 * Fetches all users with manager role
 */
export async function getManagers(): Promise<ManagerUserRow[]> {
  await ensureSettingsTableAndColumns();
  const [rows] = await db.query<ManagerUserRow[]>(
    `SELECT id, name, phone, email, plain_password, role, profile_image, created_at, updated_at
     FROM users
     WHERE role = 'manager'
     ORDER BY id ASC`
  );
  return rows;
}

/**
 * Fetches the current admin user info
 */
export async function getAdminById(adminId: number): Promise<RowDataPacket | null> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT id, name, phone, email, role, profile_image, created_at, updated_at
     FROM users
     WHERE id = ? AND role = 'admin'
     LIMIT 1`,
    [adminId]
  );
  return rows[0] || null;
}

export interface UpdateManagerInput {
  managerId?: number;
  email: string;
  password?: string;
  name?: string;
  phone?: string;
}

/**
 * Updates an existing manager or creates a new one if none exists.
 * Updates both bcrypt password_hash and plain_password for admin display.
 */
export async function updateOrCreateManager(
  input: UpdateManagerInput
): Promise<ManagerUserRow> {
  await ensureSettingsTableAndColumns();
  const email = input.email.trim().toLowerCase();
  const name = input.name?.trim() || "Store Manager";
  const phone = input.phone?.trim() || "01700000000";
  const password = input.password?.trim();

  let targetId = input.managerId;

  if (!targetId) {
    // Check if any manager already exists
    const [existingManagers] = await db.query<ManagerUserRow[]>(
      "SELECT id FROM users WHERE role = 'manager' ORDER BY id ASC LIMIT 1"
    );
    if (existingManagers.length > 0) {
      targetId = existingManagers[0].id;
    }
  }

  if (targetId) {
    // Update existing manager
    if (password) {
      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
      await db.execute(
        `UPDATE users
         SET email = ?, name = ?, phone = ?, password_hash = ?, plain_password = ?
         WHERE id = ? AND role = 'manager'`,
        [email, name, phone, passwordHash, password, targetId]
      );
    } else {
      await db.execute(
        `UPDATE users
         SET email = ?, name = ?, phone = ?
         WHERE id = ? AND role = 'manager'`,
        [email, name, phone, targetId]
      );
    }
  } else {
    // Create new manager account
    const rawPass = password || "Manager1234#";
    const passwordHash = await bcrypt.hash(rawPass, SALT_ROUNDS);

    // Ensure phone is unique by appending timestamp if collision occurs
    let candidatePhone = phone;
    const [phoneRows] = await db.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE phone = ?",
      [candidatePhone]
    );
    if (phoneRows.length > 0) {
      candidatePhone = `017${Date.now().toString().slice(-8)}`;
    }

    const [insertResult] = await db.execute<ResultSetHeader>(
      `INSERT INTO users (name, phone, email, password_hash, plain_password, role)
       VALUES (?, ?, ?, ?, ?, 'manager')`,
      [name, candidatePhone, email, passwordHash, rawPass]
    );
    targetId = insertResult.insertId;
  }

  const [updated] = await db.query<ManagerUserRow[]>(
    `SELECT id, name, phone, email, plain_password, role, profile_image, created_at, updated_at
     FROM users
     WHERE id = ? LIMIT 1`,
    [targetId]
  );

  return updated[0];
}
