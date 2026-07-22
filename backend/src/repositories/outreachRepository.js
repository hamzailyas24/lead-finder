import { query } from '../config/db.js';

export async function record({ businessId, userId, channel, subject, content }) {
  const { rows } = await query(
    `INSERT INTO outreach_messages (business_id, user_id, channel, subject, content)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [businessId, userId, channel, subject || null, content]
  );
  return rows[0];
}

export async function findByBusiness(businessId) {
  const { rows } = await query(
    'SELECT * FROM outreach_messages WHERE business_id = $1 ORDER BY created_at DESC',
    [businessId]
  );
  return rows;
}
