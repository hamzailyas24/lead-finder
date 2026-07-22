import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import * as businessRepo from '../repositories/businessRepository.js';

export const getBusiness = asyncHandler(async (req, res) => {
  const business = await businessRepo.findById(req.params.id);
  if (!business) throw new ApiError(404, 'Business not found');
  res.json({ success: true, data: business });
});
