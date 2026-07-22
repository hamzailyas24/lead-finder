import axios from 'axios';
import { tagsForCategories } from '../utils/categoryTags.js';
import { ApiError } from '../utils/asyncHandler.js';

const overpass = axios.create({
  baseURL: process.env.OVERPASS_API_URL || 'https://overpass-api.de/api/interpreter',
  timeout: 35000, // must exceed the [timeout:25] set inside the query itself
  headers: { 'User-Agent': process.env.NOMINATIM_USER_AGENT || 'lead-finder-app/1.0' },
});

async function postWithRetry(query, attempts = 2) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await overpass.post('', new URLSearchParams({ data: query }).toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      return response.data;
    } catch (err) {
      lastErr = err;
      // eslint-disable-next-line no-console
      console.error(
        `Overpass request failed (attempt ${i + 1}/${attempts}):`,
        err.response
          ? `HTTP ${err.response.status} — ${String(err.response.data).slice(0, 500)}`
          : err.message
      );
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw lastErr;
}

function buildQuery(lat, lon, radiusMeters, tags) {
  const clauses = tags
    .map((tag) => {
      const [k, v] = tag.split('=');
      const valuePart = v === 'yes' ? '' : `="${v}"`;
      return `
        node["${k}"${valuePart}](around:${radiusMeters},${lat},${lon});
        way["${k}"${valuePart}](around:${radiusMeters},${lat},${lon});
      `;
    })
    .join('\n');

  return `
    [out:json][timeout:25];
    (
      ${clauses}
    );
    out center tags;
  `;
}

function inferCategory(tags) {
  for (const key of ['amenity', 'shop', 'office', 'leisure', 'tourism', 'healthcare', 'craft']) {
    if (tags[key]) return `${key}:${tags[key]}`;
  }
  return 'unknown';
}

function extractContact(tags) {
  return {
    website: tags.website || tags['contact:website'] || null,
    email: tags.email || tags['contact:email'] || null,
    phone: tags.phone || tags['contact:phone'] || tags['contact:mobile'] || null,
    facebook: tags['contact:facebook'] || tags.facebook || null,
    instagram: tags['contact:instagram'] || tags.instagram || null,
    openingHours: tags.opening_hours || null,
  };
}

/**
 * Query Overpass for businesses matching the given categories within
 * radiusMeters of (lat, lon). Returns raw normalized business records
 * (no scoring / enrichment yet).
 */
export async function findBusinesses({ latitude, longitude, radiusMeters, categories }) {
  const tags = tagsForCategories(categories);
  if (tags.length === 0) {
    throw new ApiError(400, 'No valid categories provided');
  }

  const query = buildQuery(latitude, longitude, radiusMeters, tags);

  let data;
  try {
    data = await postWithRetry(query);
  } catch (err) {
    const detail = err.response
      ? `Overpass returned HTTP ${err.response.status}`
      : err.code === 'ECONNABORTED'
      ? 'Overpass request timed out'
      : err.message || 'Unknown network error';
    throw new ApiError(
      502,
      `Overpass API request failed (${detail}). Try a smaller radius or fewer categories.`,
      process.env.NODE_ENV === 'development' ? { query, originalError: err.message } : null
    );
  }

  if (!data || !Array.isArray(data.elements)) {
    throw new ApiError(502, 'Overpass returned an unexpected response shape.', process.env.NODE_ENV === 'development' ? data : null);
  }

  const elements = data.elements || [];

  return elements
    .filter((el) => el.tags && el.tags.name)
    .map((el) => {
      const contact = extractContact(el.tags);
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      return {
        osmId: String(el.id),
        osmType: el.type,
        name: el.tags.name,
        category: inferCategory(el.tags),
        address: [el.tags['addr:housenumber'], el.tags['addr:street'], el.tags['addr:city']]
          .filter(Boolean)
          .join(', ') || null,
        latitude: lat,
        longitude: lon,
        website: contact.website,
        email: contact.email,
        phone: contact.phone,
        facebookUrl: contact.facebook,
        instagramUrl: contact.instagram,
        openingHours: contact.openingHours,
        rawOsmTags: el.tags,
      };
    });
}