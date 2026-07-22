import { query, getClient } from '../config/db.js';

/**
 * Upsert a batch of businesses discovered for a search, then upsert their
 * lead scores. Runs inside a transaction. Returns the full business rows
 * (joined with score) in insertion order.
 */
export async function upsertBusinessesWithScores(searchId, businessesWithScores) {
  const client = await getClient();
  const results = [];
  try {
    await client.query('BEGIN');

    for (const b of businessesWithScores) {
      const { rows } = await client.query(
        `INSERT INTO businesses (
           search_id, osm_id, osm_type, name, category, address, city, country,
           latitude, longitude, website, email, phone, whatsapp,
           facebook_url, instagram_url, linkedin_url, google_rating, reviews_count,
           opening_hours, description, owner_name, company_size_estimate, years_in_business,
           has_website, website_mobile_friendly, has_android_app, has_ios_app,
           google_play_url, apple_store_url, raw_osm_tags
         ) VALUES (
           $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,
           $20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31
         )
         ON CONFLICT (osm_id, osm_type) DO UPDATE SET
           name = EXCLUDED.name,
           website = EXCLUDED.website,
           email = EXCLUDED.email,
           phone = EXCLUDED.phone,
           facebook_url = EXCLUDED.facebook_url,
           instagram_url = EXCLUDED.instagram_url,
           has_website = EXCLUDED.has_website,
           website_mobile_friendly = EXCLUDED.website_mobile_friendly,
           has_android_app = EXCLUDED.has_android_app,
           has_ios_app = EXCLUDED.has_ios_app,
           updated_at = now()
         RETURNING *`,
        [
          searchId, b.osmId, b.osmType, b.name, b.category, b.address, b.city, b.country,
          b.latitude, b.longitude, b.website, b.email, b.phone, b.whatsapp || null,
          b.facebookUrl, b.instagramUrl, b.linkedinUrl || null, b.googleRating || null, b.reviewsCount || 0,
          b.openingHours, b.description || null, b.ownerName || null, b.companySizeEstimate || null, b.yearsInBusiness || null,
          b.hasWebsite, b.websiteMobileFriendly, b.hasAndroidApp, b.hasIosApp,
          b.googlePlayUrl, b.appleStoreUrl, JSON.stringify(b.rawOsmTags || {}),
        ]
      );
      const business = rows[0];

      const { rows: scoreRows } = await client.query(
        `INSERT INTO lead_scores (business_id, score, tier, factors, estimated_revenue, reasons)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (business_id) DO UPDATE SET
           score = EXCLUDED.score, tier = EXCLUDED.tier, factors = EXCLUDED.factors,
           estimated_revenue = EXCLUDED.estimated_revenue, reasons = EXCLUDED.reasons, computed_at = now()
         RETURNING *`,
        [business.id, b.score.score, b.score.tier, JSON.stringify(b.score.factors), b.score.estimatedRevenue, b.score.reasons]
      );

      results.push({ ...business, leadScore: scoreRows[0].score, leadTier: scoreRows[0].tier, reasons: scoreRows[0].reasons });
    }

    await client.query('COMMIT');
    return results;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function findBySearchId(searchId, { page = 1, pageSize = 20, sortBy = 'score', filters = {} } = {}) {
  const conditions = ['b.search_id = $1'];
  const params = [searchId];
  let i = 2;

  if (filters.minRating != null) { conditions.push(`b.google_rating >= $${i++}`); params.push(filters.minRating); }
  if (filters.maxRating != null) { conditions.push(`b.google_rating <= $${i++}`); params.push(filters.maxRating); }
  if (filters.hasWebsite) conditions.push('b.has_website = TRUE');
  if (filters.noWebsite) conditions.push('b.has_website = FALSE');
  if (filters.hasApp) conditions.push('(b.has_android_app = TRUE OR b.has_ios_app = TRUE)');
  if (filters.noApp) conditions.push('b.has_android_app = FALSE AND b.has_ios_app = FALSE');
  if (filters.onlyEmail) conditions.push('b.email IS NOT NULL');
  if (filters.onlyPhone) conditions.push('b.phone IS NOT NULL');
  if (filters.onlyWhatsapp) conditions.push('b.whatsapp IS NOT NULL');
  if (filters.minReviews != null) { conditions.push(`b.reviews_count >= $${i++}`); params.push(filters.minReviews); }
  if (filters.maxReviews != null) { conditions.push(`b.reviews_count <= $${i++}`); params.push(filters.maxReviews); }
  if (filters.minScore != null) { conditions.push(`ls.score >= $${i++}`); params.push(filters.minScore); }

  const sortColumn = { score: 'ls.score', rating: 'b.google_rating', reviews: 'b.reviews_count', name: 'b.name' }[sortBy] || 'ls.score';
  const offset = (page - 1) * pageSize;
  params.push(pageSize, offset);

  const sql = `
    SELECT b.*, ls.score AS lead_score, ls.tier AS lead_tier, ls.reasons, ls.estimated_revenue
    FROM businesses b
    JOIN lead_scores ls ON ls.business_id = b.id
    WHERE ${conditions.join(' AND ')}
    ORDER BY ${sortColumn} DESC
    LIMIT $${i} OFFSET $${i + 1}
  `;
  const { rows } = await query(sql, params);

  const { rows: countRows } = await query(
    `SELECT COUNT(*)::int AS total FROM businesses b JOIN lead_scores ls ON ls.business_id = b.id WHERE ${conditions.join(' AND ')}`,
    params.slice(0, i - 1)
  );

  return { businesses: rows, total: countRows[0].total, page, pageSize };
}

export async function findById(id) {
  const { rows } = await query(
    `SELECT b.*, ls.score AS lead_score, ls.tier AS lead_tier, ls.reasons, ls.factors, ls.estimated_revenue
     FROM businesses b LEFT JOIN lead_scores ls ON ls.business_id = b.id
     WHERE b.id = $1`,
    [id]
  );
  return rows[0] || null;
}

export async function findByIds(ids) {
  const { rows } = await query(
    `SELECT b.*, ls.score AS lead_score, ls.tier AS lead_tier
     FROM businesses b LEFT JOIN lead_scores ls ON ls.business_id = b.id
     WHERE b.id = ANY($1::uuid[])`,
    [ids]
  );
  return rows;
}

export async function topIndustries(limit = 5) {
  const { rows } = await query(
    `SELECT category, COUNT(*)::int AS count, ROUND(AVG(ls.score))::int AS avg_score
     FROM businesses b JOIN lead_scores ls ON ls.business_id = b.id
     GROUP BY category ORDER BY count DESC LIMIT $1`,
    [limit]
  );
  return rows;
}

export async function countAll() {
  const { rows } = await query('SELECT COUNT(*)::int AS total FROM businesses', []);
  return rows[0].total;
}

export async function averageScore() {
  const { rows } = await query('SELECT ROUND(AVG(score))::int AS avg FROM lead_scores', []);
  return rows[0].avg || 0;
}
