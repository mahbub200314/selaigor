
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "node:fs";

dotenv.config();

const ssl = process.env.DB_SSL_CA
  ? { ca: fs.readFileSync(process.env.DB_SSL_CA, "utf8") }
  : undefined;

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function testDbConnection(): Promise<void> {
  const connection = await db.getConnection();

  try {
    await connection.ping();
    console.log("MySQL database connected successfully!");
  } finally {
    connection.release();
  }
}

export default db;
