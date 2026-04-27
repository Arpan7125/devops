import pg from "pg";

const { Pool } = pg;

let pool;

export function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL
    });
  }

  return pool;
}

export async function initializeDatabase() {
  const client = await getPool().connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS app_meta (
        id SERIAL PRIMARY KEY,
        name VARCHAR(80) NOT NULL,
        value VARCHAR(255) NOT NULL
      )
    `);

    const existing = await client.query(
      "SELECT 1 FROM app_meta WHERE name = $1 LIMIT 1",
      ["app_version"]
    );

    if (existing.rowCount === 0) {
      await client.query(
        "INSERT INTO app_meta (name, value) VALUES ($1, $2)",
        ["app_version", "1.0.0"]
      );
    }
  } finally {
    client.release();
  }
}

export async function getAppVersion() {
  const result = await getPool().query(
    "SELECT value FROM app_meta WHERE name = $1 LIMIT 1",
    ["app_version"]
  );

  return result.rows[0]?.value ?? "unknown";
}

