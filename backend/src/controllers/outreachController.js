import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import * as businessRepo from '../repositories/businessRepository.js';
import * as outreachRepo from '../repositories/outreachRepository.js';
import { generateOutreach } from '../services/outreachService.js';

export const createOutreach = asyncHandler(async (req, res) => {
  const { businessId, channel } = req.body;
  const business = await businessRepo.findById(businessId);
  if (!business) throw new ApiError(404, 'Business not found');

  const generated = generateOutreach(
    { name: business.name, ownerName: business.owner_name, hasWebsite: business.has_website, reasons: business.reasons },
    channel
  );

  const saved = await outreachRepo.record({
    businessId, userId: req.user.id, channel, subject: generated.subject, content: generated.content,
  });

  res.status(201).json({ success: true, data: saved });
});

export const listOutreach = asyncHandler(async (req, res) => {
  const messages = await outreachRepo.findByBusiness(req.params.businessId);
  res.json({ success: true, data: messages });
});
