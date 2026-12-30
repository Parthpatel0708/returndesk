import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { connect } from "./connect.mjs";

const migrationsDir = new URL("./migrations/", import.meta.url);

/** Applies every migration file that has not been applied yet, in file name order. */
export async function migrate(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename   text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);
  const { rows } = await client.query("SELECT filename FROM schema_migrations");
  const applied = new Set(rows.map((row) => row.filename));

  const files = (await readdir(migrationsDir)).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = await readFile(new URL(file, migrationsDir), "utf8");
    // Postgres can roll back DDL, so a migration that fails halfway leaves nothing behind.
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [file]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
    console.log(`Applied ${file}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const client = await connect();
  try {
    await migrate(client);
    console.log("The database is up to date.");
  } finally {
    await client.end();
  }
}
