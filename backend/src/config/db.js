import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is not set. Add your PostgreSQL connection string to .env before starting the server.'
  );
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  // eslint-disable-next-line no-console
  console.error('Unexpected PostgreSQL pool error', err);
});

/**
 * Always use parameterized queries — never string-concatenate SQL.
 * Example: query('SELECT * FROM businesses WHERE id = $1', [id])
 */
export async function query(text, params) {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  if (process.env.NODE_ENV === 'development') {
    // eslint-disable-next-line no-console
    console.log('executed query', { text, duration, rows: result.rowCount });
  }
  return result;
}

export async function getClient() {
  // Use for multi-statement transactions:
  // const client = await getClient(); try { await client.query('BEGIN'); ... } finally { client.release(); }
  return pool.connect();
}
