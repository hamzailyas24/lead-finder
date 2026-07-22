import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { geocodeCity } from '../services/geocodingService.js';
import { findBusinesses } from '../services/overpassService.js';
import { enrichBusiness } from '../services/enrichmentService.js';
import { scoreBusiness } from '../services/scoringService.js';
import * as searchRepo from '../repositories/searchRepository.js';
import * as businessRepo from '../repositories/businessRepository.js';
import * as activityLog from '../repositories/activityLogRepository.js';

// Cap concurrent website enrichment fetches so we don't hammer target sites
// or time out the whole request on a slow one.
async function enrichAll(businesses, concurrency = 5) {
  const results = [];
  for (let i = 0; i < businesses.length; i += concurrency) {
    const batch = businesses.slice(i, i + concurrency);
    const enriched = await Promise.all(
      batch.map(async (b) => ({ ...b, ...(await enrichBusiness(b)) }))
    );
    results.push(...enriched);
  }
  return results;
}

export const runSearch = asyncHandler(async (req, res) => {
  const { country, city, radiusMeters, categories, filters } = req.body;
  const userId = req.user.id;

  const geo = await geocodeCity(city, country);

  const search = await searchRepo.create({
    userId, country, city, latitude: geo.latitude, longitude: geo.longitude, radiusMeters, categories, filters,
  });

  try {
    const rawBusinesses = await findBusinesses({
      latitude: geo.latitude, longitude: geo.longitude, radiusMeters, categories,
    });

    // Cap discovery size to keep enrichment/scoring responsive.
    const capped = rawBusinesses.slice(0, 60);
    const enriched = await enrichAll(capped);
    const withScores = enriched.map((b) => ({ ...b, city, country, score: scoreBusiness(b) }));

    const saved = await businessRepo.upsertBusinessesWithScores(search.id, withScores);
    await searchRepo.markComplete(search.id, saved.length);
    await activityLog.log({
      userId, action: 'search.run', entityType: 'search', entityId: search.id,
      metadata: { city, country, resultCount: saved.length }, ipAddress: req.ip,
    });

    res.json({
      success: true,
      data: {
        search: { ...search, status: 'completed', result_count: saved.length },
        businesses: saved.map((b) => ({
          id: b.id, name: b.name, category: b.category, address: b.address,
          leadScore: b.leadScore, leadTier: b.leadTier, website: b.website,
          email: b.email, phone: b.phone, googleRating: b.google_rating, reviewsCount: b.reviews_count,
        })),
      },
    });
  } catch (err) {
    await searchRepo.markFailed(search.id);
    throw err;
  }
});

export const recentSearches = asyncHandler(async (req, res) => {
  const searches = await searchRepo.findRecentByUser(req.user.id);
  res.json({ success: true, data: searches });
});

export const getSearchResults = asyncHandler(async (req, res) => {
  const { searchId } = req.params;
  const search = await searchRepo.findById(searchId);
  if (!search || search.user_id !== req.user.id) throw new ApiError(404, 'Search not found');

  const page = Number(req.query.page) || 1;
  const pageSize = Math.min(Number(req.query.pageSize) || 20, 100);
  const sortBy = req.query.sortBy || 'score';

  const filters = {
    minRating: req.query.minRating ? Number(req.query.minRating) : undefined,
    maxRating: req.query.maxRating ? Number(req.query.maxRating) : undefined,
    hasWebsite: req.query.hasWebsite === 'true',
    noWebsite: req.query.noWebsite === 'true',
    hasApp: req.query.hasApp === 'true',
    noApp: req.query.noApp === 'true',
    onlyEmail: req.query.onlyEmail === 'true',
    onlyPhone: req.query.onlyPhone === 'true',
    onlyWhatsapp: req.query.onlyWhatsapp === 'true',
    minReviews: req.query.minReviews ? Number(req.query.minReviews) : undefined,
    maxReviews: req.query.maxReviews ? Number(req.query.maxReviews) : undefined,
    minScore: req.query.minScore ? Number(req.query.minScore) : undefined,
  };

  const result = await businessRepo.findBySearchId(searchId, { page, pageSize, sortBy, filters });
  res.json({ success: true, data: result });
});
