import express from 'express';
import { body, param } from 'express-validator';
import {
  cancelBooking,
  checkAvailability,
  createBooking,
  getAllBookings,
  getBookingById,
  getMyBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/check-availability',
  [
    body('vehicleId').notEmpty().withMessage('Vehicle ID is required.'),
    body('pickupDate').isISO8601().withMessage('Valid pickup date is required.'),
    body('returnDate').isISO8601().withMessage('Valid return date is required.'),
  ],
  validateRequest,
  checkAvailability
);

router.get('/my', protect, getMyBookings);
router.get('/', protect, authorize('admin'), getAllBookings);

router.post(
  '/',
  protect,
  [
    body('vehicleId').notEmpty().withMessage('Vehicle ID is required.'),
    body('pickupDate').isISO8601().withMessage('Valid pickup date is required.'),
    body('returnDate').isISO8601().withMessage('Valid return date is required.'),
    body('couponCode').optional({ values: 'falsy' }).isString().trim(),
    body('customerDetails.name').trim().notEmpty().withMessage('Driver full name is required.'),
    body('customerDetails.email').trim().isEmail().withMessage('Valid driver email is required.'),
    body('customerDetails.phone').trim().notEmpty().withMessage('Driver phone number is required.'),
    body('customerDetails.license').trim().notEmpty().withMessage('Driver license number is required.'),
    body('customerDetails.specialRequests').optional().isString().trim(),
  ],
  validateRequest,
  createBooking
);

router.get(
  '/:id',
  protect,
  [param('id').isMongoId().withMessage('Invalid booking ID.')],
  validateRequest,
  getBookingById
);

router.patch(
  '/:id/cancel',
  protect,
  [param('id').isMongoId().withMessage('Invalid booking ID.')],
  validateRequest,
  cancelBooking
);

router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  [
    param('id').isMongoId().withMessage('Invalid booking ID.'),
    body('status').isIn(['Upcoming', 'Completed', 'Cancelled']).withMessage('Invalid booking status.'),
  ],
  validateRequest,
  updateBookingStatus
);

export default router;
