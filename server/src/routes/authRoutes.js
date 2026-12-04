import express from 'express';
import rateLimit from 'express-rate-limit';
import { body } from 'express-validator';
import {
  adminLogin,
  changePassword,
  getMe,
  login,
  register,
  updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
    body('phone').optional().isString().trim().isLength({ max: 40 }).withMessage('Phone number is too long.'),
    body('driverLicense').optional().isString().trim().isLength({ max: 40 }).withMessage('Driver license is too long.'),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Please provide a valid email address.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  login
);

router.post(
  '/admin/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Please provide a valid admin email.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  adminLogin
);

router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
    body('email').optional().trim().isEmail().withMessage('Please provide a valid email address.'),
    body('phone').optional().isString().trim().isLength({ max: 40 }).withMessage('Phone number is too long.'),
    body('driverLicense').optional().isString().trim().isLength({ max: 40 }).withMessage('Driver license is too long.'),
  ],
  validateRequest,
  updateProfile
);

router.put(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long.'),
  ],
  validateRequest,
  changePassword
);

export default router;
