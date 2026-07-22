import app from './app.js';
import { pool } from './config/db.js';

const PORT = process.env.PORT || 4000;

async function start() {
  // Fail fast if the database isn't reachable.
  await pool.query('SELECT 1');
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Lead Finder API listening on port ${PORT}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
