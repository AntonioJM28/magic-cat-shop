import { Client, type QueryResult, type QueryResultRow } from "pg";

function getConnectionString(): string {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  return connectionString;
}

function shouldUseSsl(connectionString: string): boolean {
  return /sslmode=require|render\.com|neon\.tech|supabase\.co|amazonaws\.com/i.test(
    connectionString,
  );
}

function newClient(): Client {
  const connectionString = getConnectionString();
  return new Client({
    connectionString,
    ssl: shouldUseSsl(connectionString) ? { rejectUnauthorized: false } : undefined,
  });
}

/**
 * Each query opens a fresh TCP connection. This avoids "Connection terminated
 * unexpectedly" errors in serverless/Worker runtimes where idle pooled sockets
 * are killed between requests.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: ReadonlyArray<unknown>,
): Promise<QueryResult<T>> {
  const client = newClient();
  await client.connect();
  try {
    return await client.query<T>(text, params as unknown[] | undefined);
  } finally {
    try {
      await client.end();
    } catch (e) {
      console.error("[pg end error]", e);
    }
  }
}

export async function withTransaction<T>(
  fn: (client: Client) => Promise<T>,
): Promise<T> {
  const client = newClient();
  await client.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackErr) {
      console.error("[pg rollback error]", rollbackErr);
    }
    throw err;
  } finally {
    try {
      await client.end();
    } catch (e) {
      console.error("[pg end error]", e);
    }
  }
}

export type { Client as PgClient } from "pg";
