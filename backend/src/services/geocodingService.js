import axios from 'axios';
import { ApiError } from '../utils/asyncHandler.js';

const nominatim = axios.create({
  baseURL: process.env.NOMINATIM_API_URL || 'https://nominatim.openstreetmap.org',
  headers: { 'User-Agent': process.env.NOMINATIM_USER_AGENT || 'lead-finder-app/1.0' },
  timeout: 10000,
});

/**
 * Geocode "City, Country" into lat/lng + a bounding box.
 */
export async function geocodeCity(city, country) {
  const { data } = await nominatim.get('/search', {
    params: {
      city,
      country,
      format: 'jsonv2',
      limit: 1,
      addressdetails: 1,
    },
  });

  if (!data || data.length === 0) {
    throw new ApiError(404, `Could not geocode "${city}, ${country}". Check spelling and try again.`);
  }

  const result = data[0];
  return {
    latitude: parseFloat(result.lat),
    longitude: parseFloat(result.lon),
    displayName: result.display_name,
    boundingBox: result.boundingbox?.map(Number), // [south, north, west, east]
  };
}
