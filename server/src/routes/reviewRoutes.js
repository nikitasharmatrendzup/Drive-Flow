import express from 'express';
import { body, param } from 'express-validator';
import {
  createReview,
  deleteReview,
  getVehicleReviews,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get(
  '/vehicle/:vehicleId',
  [param('vehicleId').trim().notEmpty().withMessage('Vehicle ID is required.')],
  validateRequest,
  getVehicleReviews
);

router.post(
  '/',
  protect,
  [
    body('vehicleId').trim().notEmpty().withMessage('Valid vehicle ID is required.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().isLength({ min: 5, max: 1000 }).withMessage('Comment must be 5–1000 characters.'),
  ],
  validateRequest,
  createReview
);

router.delete(
  '/:id',
  protect,
  [param('id').isMongoId().withMessage('Invalid review ID.')],
  validateRequest,
  deleteReview
);

export default router;
