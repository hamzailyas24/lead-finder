import { Router } from 'express';
import * as savedLeadController from '../controllers/savedLeadController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, saveLeadSchema, updateLeadStatusSchema, noteSchema } from '../validation/schemas.js';

const router = Router();

router.post('/save', requireAuth, validate(saveLeadSchema), savedLeadController.saveLead);
router.get('/save', requireAuth, savedLeadController.listSavedLeads);
router.patch('/save/:id/status', requireAuth, validate(updateLeadStatusSchema), savedLeadController.updateLeadStatus);
router.delete('/save/:id', requireAuth, savedLeadController.deleteSavedLead);
router.post('/save/:id/notes', requireAuth, validate(noteSchema), savedLeadController.addNote);
router.get('/save/:id/notes', requireAuth, savedLeadController.listNotes);

export default router;
