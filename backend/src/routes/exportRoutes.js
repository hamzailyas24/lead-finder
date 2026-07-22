import { Router } from 'express';
import * as exportController from '../controllers/exportController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, exportSchema } from '../validation/schemas.js';

const router = Router();

router.post('/export', requireAuth, validate(exportSchema), exportController.createExport);
router.get('/export/history', requireAuth, exportController.exportHistory);

export default router;
