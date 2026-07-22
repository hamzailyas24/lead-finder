import { Router } from 'express';
import * as outreachController from '../controllers/outreachController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, outreachSchema } from '../validation/schemas.js';

const router = Router();

router.post('/outreach', requireAuth, validate(outreachSchema), outreachController.createOutreach);
router.get('/outreach/:businessId', requireAuth, outreachController.listOutreach);

export default router;
