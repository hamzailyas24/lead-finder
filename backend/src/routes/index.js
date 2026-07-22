import { Router } from 'express';
import authRoutes from './authRoutes.js';
import searchRoutes from './searchRoutes.js';
import businessRoutes from './businessRoutes.js';
import savedLeadRoutes from './savedLeadRoutes.js';
import exportRoutes from './exportRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import outreachRoutes from './outreachRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/', searchRoutes);
router.use('/', businessRoutes);
router.use('/', savedLeadRoutes);
router.use('/', exportRoutes);
router.use('/', dashboardRoutes);
router.use('/', outreachRoutes);

router.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

export default router;
