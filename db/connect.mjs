import nextEnv from "@next/env";
import pg from "pg";

// Reads .env the same way Next.js does, so the scripts and the app share one setting.
nextEnv.loadEnvConfig(process.cwd());

export async function connect(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  }
  const client = new pg.Client({ connectionString });
  await client.connect();
  return client;
}
