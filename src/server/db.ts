import { Pool, type PoolClient } from "pg";

// Next.js reloads modules in development. Keeping the pool on globalThis stops every
// reload from opening another set of connections.
const globalForDb = globalThis as typeof globalThis & { pool?: Pool };

export function getPool(): Pool {
  if (!globalForDb.pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set.");

    globalForDb.pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 10_000 });
    // Without a listener, an idle connection that drops would crash the process.
    globalForDb.pool.on("error", (error) => console.error("Idle database connection failed", error));
  }
  return globalForDb.pool;
}

export async function withTransaction<Result>(work: (client: PoolClient) => Promise<Result>): Promise<Result> {
  const client = await getPool().connect();
  let brokenConnection: Error | undefined;
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch((rollbackError: Error) => {
      brokenConnection = rollbackError;
    });
    throw error;
  } finally {
    // Passing an error makes the pool discard this connection instead of reusing it.
    client.release(brokenConnection);
  }
}
