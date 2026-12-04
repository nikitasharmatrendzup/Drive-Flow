import express from 'express';
import { body, param } from 'express-validator';
import { getCustomers, updateCustomerStatus } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/', getCustomers);

router.patch(
  '/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid customer ID.'),
    body('status').isIn(['Active', 'Inactive']).withMessage('Status must be Active or Inactive.'),
  ],
  validateRequest,
  updateCustomerStatus
);

export default router;
