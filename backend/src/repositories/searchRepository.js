import { query } from '../config/db.js';

export async function create({ userId, country, city, latitude, longitude, radiusMeters, categories, filters }) {
  const { rows } = await query(
    `INSERT INTO searches (user_id, country, city, latitude, longitude, radius_meters, categories, filters, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'running') RETURNING *`,
    [userId, country, city, latitude, longitude, radiusMeters, categories, JSON.stringify(filters || {})]
  );
  return rows[0];
}

export async function markComplete(searchId, resultCount) {
  await query(
    `UPDATE searches SET status = 'completed', result_count = $2 WHERE id = $1`,
    [searchId, resultCount]
  );
}

export async function markFailed(searchId) {
  await query(`UPDATE searches SET status = 'failed' WHERE id = $1`, [searchId]);
}

export async function findRecentByUser(userId, limit = 10) {
  const { rows } = await query(
    `SELECT * FROM searches WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
    [userId, limit]
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await query('SELECT * FROM searches WHERE id = $1', [id]);
  return rows[0] || null;
}

export async function topCities(limit = 5) {
  const { rows } = await query(
    `SELECT city, country, COUNT(*)::int AS search_count
     FROM searches GROUP BY city, country ORDER BY search_count DESC LIMIT $1`,
    [limit]
  );
  return rows;
}
