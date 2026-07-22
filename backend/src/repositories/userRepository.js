import { query } from '../config/db.js';

export async function findByEmail(email) {
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0] || null;
}

export async function findById(id) {
  const { rows } = await query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0] || null;
}

export async function create({ email, passwordHash, fullName }) {
  const { rows } = await query(
    `INSERT INTO users (email, password_hash, full_name) VALUES ($1, $2, $3) RETURNING *`,
    [email, passwordHash, fullName || null]
  );
  return rows[0];
}

export function sanitize(user) {
  const { password_hash, ...safe } = user;
  return safe;
}
