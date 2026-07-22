import { query } from '../config/db.js';

export async function log({ userId, action, entityType, entityId, metadata, ipAddress }) {
  await query(
    `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, metadata, ip_address)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [userId || null, action, entityType || null, entityId || null, JSON.stringify(metadata || {}), ipAddress || null]
  );
}

export async function recent(limit = 50) {
  const { rows } = await query('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT $1', [limit]);
  return rows;
}
