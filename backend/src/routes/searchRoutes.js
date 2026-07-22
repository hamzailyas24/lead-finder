import { Router } from 'express';
import * as searchController from '../controllers/searchController.js';
import { requireAuth } from '../middleware/auth.js';
import { searchLimiter } from '../middleware/rateLimiter.js';
import { validate, searchSchema } from '../validation/schemas.js';

const router = Router();

router.post('/search', requireAuth, searchLimiter, validate(searchSchema), searchController.runSearch);
router.get('/search/recent', requireAuth, searchController.recentSearches);
router.get('/search/:searchId/results', requireAuth, searchController.getSearchResults);

export default router;
