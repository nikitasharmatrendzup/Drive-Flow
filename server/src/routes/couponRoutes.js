import express from 'express';
import { body, param } from 'express-validator';
import {
  createCoupon,
  deleteCoupon,
  getCoupons,
  updateCoupon,
  validateCoupon,
} from '../controllers/couponController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/validate',
  protect,
  [
    body('code').trim().notEmpty().withMessage('Coupon code is required.'),
    body('subtotal').isFloat({ min: 0 }).withMessage('Valid USD subtotal is required.'),
  ],
  validateRequest,
  validateCoupon
);

router.get('/', protect, authorize('admin'), getCoupons);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('code').trim().isLength({ min: 3, max: 30 }).withMessage('Coupon code must be 3–30 characters.'),
    body('type').isIn(['percentage', 'fixed']).withMessage('Coupon type must be percentage or fixed.'),
    body('discount').isFloat({ min: 1 }).withMessage('Discount must be at least 1.'),
    body('minAmount').optional().isFloat({ min: 0 }).withMessage('Minimum amount cannot be negative.'),
    body('expiryDate').isISO8601().withMessage('Valid expiry date is required.'),
    body('active').optional().isBoolean(),
    body('usageLimit').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('Usage limit must be at least 1.'),
  ],
  validateRequest,
  createCoupon
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    param('id').isMongoId().withMessage('Invalid coupon ID.'),
    body('code').optional().trim().isLength({ min: 3, max: 30 }).withMessage('Coupon code must be 3–30 characters.'),
    body('type').optional().isIn(['percentage', 'fixed']),
    body('discount').optional().isFloat({ min: 1 }),
    body('minAmount').optional().isFloat({ min: 0 }),
    body('expiryDate').optional().isISO8601(),
    body('active').optional().isBoolean(),
    body('usageLimit').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('Usage limit must be at least 1.'),
  ],
  validateRequest,
  updateCoupon
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  [param('id').isMongoId().withMessage('Invalid coupon ID.')],
  validateRequest,
  deleteCoupon
);

export default router;
