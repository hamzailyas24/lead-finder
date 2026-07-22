import { query } from '../config/db.js';

export async function recordExport({ userId, searchId, format, filePath, recordCount }) {
  const { rows } = await query(
    `INSERT INTO exports (user_id, search_id, format, file_path, record_count)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [userId, searchId || null, format, filePath, recordCount]
  );
  return rows[0];
}

export async function findExportsByUser(userId, limit = 20) {
  const { rows } = await query(
    'SELECT * FROM exports WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
    [userId, limit]
  );
  return rows;
}
