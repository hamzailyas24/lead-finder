import { query } from '../config/db.js';

export async function save(userId, businessId, status = 'New') {
  const { rows } = await query(
    `INSERT INTO saved_leads (user_id, business_id, status) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, business_id) DO UPDATE SET status = EXCLUDED.status, updated_at = now()
     RETURNING *`,
    [userId, businessId, status]
  );
  return rows[0];
}

export async function updateStatus(userId, savedLeadId, status) {
  const { rows } = await query(
    `UPDATE saved_leads SET status = $3, updated_at = now() WHERE id = $1 AND user_id = $2 RETURNING *`,
    [savedLeadId, userId, status]
  );
  return rows[0] || null;
}

export async function remove(userId, savedLeadId) {
  await query('DELETE FROM saved_leads WHERE id = $1 AND user_id = $2', [savedLeadId, userId]);
}

export async function findByUser(userId, status) {
  const params = [userId];
  let sql = `
    SELECT sl.*, b.name, b.category, b.address, b.phone, b.email, b.website, ls.score AS lead_score
    FROM saved_leads sl
    JOIN businesses b ON b.id = sl.business_id
    LEFT JOIN lead_scores ls ON ls.business_id = b.id
    WHERE sl.user_id = $1`;
  if (status) {
    sql += ' AND sl.status = $2';
    params.push(status);
  }
  sql += ' ORDER BY sl.updated_at DESC';
  const { rows } = await query(sql, params);
  return rows;
}

export async function countAllForUser(userId) {
  const { rows } = await query('SELECT COUNT(*)::int AS total FROM saved_leads WHERE user_id = $1', [userId]);
  return rows[0].total;
}

export async function addNote(savedLeadId, userId, content) {
  const { rows } = await query(
    `INSERT INTO notes (saved_lead_id, user_id, content) VALUES ($1, $2, $3) RETURNING *`,
    [savedLeadId, userId, content]
  );
  return rows[0];
}

export async function findNotes(savedLeadId) {
  const { rows } = await query('SELECT * FROM notes WHERE saved_lead_id = $1 ORDER BY created_at DESC', [savedLeadId]);
  return rows;
}
