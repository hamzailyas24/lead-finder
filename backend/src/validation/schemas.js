import { z } from 'zod';
import { ApiError } from '../utils/asyncHandler.js';

export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    return next(new ApiError(400, 'Validation failed', result.error.flatten()));
  }
  req[source] = result.data;
  next();
};

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1).max(255).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const searchSchema = z.object({
  country: z.string().min(1),
  city: z.string().min(1),
  radiusMeters: z.coerce.number().int().min(500).max(50000).default(5000),
  categories: z.array(z.string()).min(1),
  filters: z
    .object({
      minRating: z.coerce.number().min(0).max(5).optional(),
      maxRating: z.coerce.number().min(0).max(5).optional(),
      hasWebsite: z.boolean().optional(),
      noWebsite: z.boolean().optional(),
      hasApp: z.boolean().optional(),
      noApp: z.boolean().optional(),
      onlyEmail: z.boolean().optional(),
      onlyPhone: z.boolean().optional(),
      onlyWhatsapp: z.boolean().optional(),
      minReviews: z.coerce.number().int().min(0).optional(),
      maxReviews: z.coerce.number().int().min(0).optional(),
      minScore: z.coerce.number().int().min(0).max(100).optional(),
    })
    .optional()
    .default({}),
});

export const saveLeadSchema = z.object({
  businessId: z.string().uuid(),
  status: z
    .enum(['New', 'Contacted', 'Interested', 'Meeting Scheduled', 'Proposal Sent', 'Closed Won', 'Closed Lost'])
    .optional(),
});

export const updateLeadStatusSchema = z.object({
  status: z.enum(['New', 'Contacted', 'Interested', 'Meeting Scheduled', 'Proposal Sent', 'Closed Won', 'Closed Lost']),
});

export const noteSchema = z.object({
  content: z.string().min(1).max(5000),
});

export const exportSchema = z.object({
  searchId: z.string().uuid().optional(),
  businessIds: z.array(z.string().uuid()).optional(),
  format: z.enum(['csv', 'xlsx', 'pdf', 'json']),
});

export const outreachSchema = z.object({
  businessId: z.string().uuid(),
  channel: z.enum(['email', 'linkedin', 'whatsapp', 'call_script', 'follow_up_email']),
});
