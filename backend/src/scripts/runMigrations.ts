import fs from "node:fs/promises";
import path from "node:path";
import db from "../config/db";

async function runMigrations() {
  const migrationsDirectory = path.join(__dirname, "..", "migrations");
  const migrationFiles = (await fs.readdir(migrationsDirectory))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  const connection = await db.getConnection();
  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename VARCHAR(255) PRIMARY KEY,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    for (const filename of migrationFiles) {
      const [applied] = await connection.query(
        "SELECT filename FROM schema_migrations WHERE filename = ?",
        [filename],
      );
      if ((applied as unknown[]).length > 0) continue;

      const sql = await fs.readFile(path.join(migrationsDirectory, filename), "utf8");
      await connection.beginTransaction();
      try {
        for (const statement of sql.split(/;\s*(?:\r?\n|$)/).map((part) => part.trim()).filter(Boolean)) {
          await connection.query(statement);
        }
        await connection.query("INSERT INTO schema_migrations (filename) VALUES (?)", [filename]);
        await connection.commit();
        console.log(`Applied ${filename}`);
      } catch (error) {
        await connection.rollback();
        throw error;
      }
    }
  } finally {
    connection.release();
  }
}

runMigrations()
  .then(() => db.end())
  .catch(async (error) => {
    console.error("Migration failed:", error);
    await db.end();
    process.exitCode = 1;
  });
