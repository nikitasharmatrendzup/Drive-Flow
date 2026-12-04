import express from 'express';
import rateLimit from 'express-rate-limit';
import { body, param } from 'express-validator';
import {
  getContactMessages,
  submitContactMessage,
  updateContactMessageStatus,
} from '../controllers/contactController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many contact requests. Please wait and try again.' },
});

router.post(
  '/',
  contactLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
    body('email').trim().isEmail().withMessage('Valid email address is required.'),
    body('subject').trim().isLength({ min: 2, max: 150 }).withMessage('Subject is required.'),
    body('message').trim().isLength({ min: 5, max: 2000 }).withMessage('Message must be 5–2000 characters.'),
  ],
  validateRequest,
  submitContactMessage
);

router.get('/', protect, authorize('admin'), getContactMessages);

router.patch(
  '/:id',
  protect,
  authorize('admin'),
  [
    param('id').isMongoId().withMessage('Invalid message ID.'),
    body('status').optional().isIn(['New', 'Read', 'Resolved']).withMessage('Invalid message status.'),
    body('adminNotes').optional().isString().trim(),
  ],
  validateRequest,
  updateContactMessageStatus
);

export default router;
