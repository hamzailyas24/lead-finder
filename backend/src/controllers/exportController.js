import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import * as businessRepo from '../repositories/businessRepository.js';
import * as exportRepo from '../repositories/exportRepository.js';
import { exportBusinesses } from '../services/exportService.js';

function toExportRow(b) {
  return {
    name: b.name, category: b.category, leadScore: b.lead_score, leadTier: b.lead_tier,
    address: b.address, phone: b.phone, email: b.email, website: b.website,
    googleRating: b.google_rating, reviewsCount: b.reviews_count,
    facebookUrl: b.facebook_url, instagramUrl: b.instagram_url, linkedinUrl: b.linkedin_url,
  };
}

export const createExport = asyncHandler(async (req, res) => {
  const { businessIds, format } = req.body;
  if (!businessIds || businessIds.length === 0) {
    throw new ApiError(400, 'businessIds is required (list of business UUIDs to export)');
  }

  const businesses = await businessRepo.findByIds(businessIds);
  const rows = businesses.map(toExportRow);
  const { filePath, filename } = await exportBusinesses(rows, format);

  await exportRepo.recordExport({
    userId: req.user.id, searchId: req.body.searchId, format, filePath, recordCount: rows.length,
  });

  res.download(filePath, filename);
});

export const exportHistory = asyncHandler(async (req, res) => {
  const exports = await exportRepo.findExportsByUser(req.user.id);
  res.json({ success: true, data: exports });
});
