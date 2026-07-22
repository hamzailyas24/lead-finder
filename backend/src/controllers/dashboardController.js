import { asyncHandler } from '../utils/asyncHandler.js';
import * as businessRepo from '../repositories/businessRepository.js';
import * as searchRepo from '../repositories/searchRepository.js';
import * as savedLeadRepo from '../repositories/savedLeadRepository.js';
import * as exportRepo from '../repositories/exportRepository.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const [totalLeads, avgScore, topIndustries, recentSearches, savedLeads, exportHistory] = await Promise.all([
    businessRepo.countAll(),
    businessRepo.averageScore(),
    businessRepo.topIndustries(5),
    searchRepo.findRecentByUser(userId, 5),
    savedLeadRepo.countAllForUser(userId),
    exportRepo.findExportsByUser(userId, 5),
  ]);

  res.json({
    success: true,
    data: { totalLeads, averageScore: avgScore, topIndustries, recentSearches, savedLeadsCount: savedLeads, exportHistory },
  });
});
