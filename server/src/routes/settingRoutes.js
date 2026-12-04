import express from 'express';
import { body } from 'express-validator';
import {
  getDashboardStats,
  getSettings,
  updateSettings,
} from '../controllers/settingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/settings', getSettings);

router.put(
  '/settings',
  protect,
  authorize('admin'),
  [
    body('siteName').optional().trim().notEmpty().withMessage('Site name cannot be empty.'),
    body('taxRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax rate must be between 0 and 100.'),
    body('maintenanceMode').optional().isBoolean().withMessage('Maintenance mode must be boolean.'),
  ],
  validateRequest,
  updateSettings
);

router.get('/admin/stats', protect, authorize('admin'), getDashboardStats);

export default router;
