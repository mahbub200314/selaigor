
import db from "../config/db";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import bcrypt from "bcrypt";

export interface User extends RowDataPacket {
  id: number;
  name: string;
  phone: string;
  email: string;
  password_hash: string;
  role: "customer" | "manager" | "admin";
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserInput {
  name: string;
  phone: string;
  email: string;
  password: string;
}

const SALT_ROUNDS = 12;

export async function findUserByEmailOrPhone(
  email: string,
  phone: string,
): Promise<User | null> {
  const [rows] = await db.execute<User[]>(
    `SELECT id, name, phone, email, password_hash, role,
            created_at, updated_at
     FROM users
     WHERE email = ? OR phone = ?
     LIMIT 1`,
    [email, phone],
  );

  return rows[0] ?? null;
}

export async function findUserByLogin(
  identifier: string,
): Promise<User | null> {
  const [rows] = await db.execute<User[]>(
    `SELECT id, name, phone, email, password_hash, role,
            created_at, updated_at
     FROM users
     WHERE email = ? OR phone = ?
     LIMIT 1`,
    [identifier, identifier],
  );

  return rows[0] ?? null;
}

export async function createUser(
  input: CreateUserInput,
): Promise<number> {
  const passwordHash = await bcrypt.hash(
    input.password,
    SALT_ROUNDS,
  );

  const [result] = await db.execute<ResultSetHeader>(
    `INSERT INTO users (name, phone, email, password_hash)
     VALUES (?, ?, ?, ?)`,
    [
      input.name.trim(),
      input.phone.trim(),
      input.email.trim().toLowerCase(),
      passwordHash,
    ],
  );

  return result.insertId;
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}
