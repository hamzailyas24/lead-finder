import { Router } from 'express';
import * as businessController from '../controllers/businessController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/business/:id', requireAuth, businessController.getBusiness);

export default router;
