import express from 'express';
import { body, param } from 'express-validator';
import {
  createVehicle,
  deleteVehicle,
  getAllVehiclesAdmin,
  getVehicleById,
  getVehicles,
  updateVehicle,
} from '../controllers/vehicleController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { VEHICLE_CATEGORIES } from '../models/Vehicle.js';

const router = express.Router();

router.get('/', getVehicles);
router.get('/admin/all', protect, authorize('admin'), getAllVehiclesAdmin);
router.get('/:id', getVehicleById);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Vehicle name is required.'),
    body('category').isIn(VEHICLE_CATEGORIES).withMessage('Invalid vehicle category.'),
    body('pricePerDay').isFloat({ min: 1 }).withMessage('Price per day must be at least $1 USD.'),
    body('promotionalPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Promotional price must be a non-negative number.'),
    body('image').trim().isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Valid HTTP/HTTPS vehicle image URL is required.'),
    body('transmission').isIn(['Automatic', 'Manual']).withMessage('Transmission must be Automatic or Manual.'),
    body('seats').isInt({ min: 1, max: 15 }).withMessage('Seats must be between 1 and 15.'),
    body('fuelType').trim().notEmpty().withMessage('Fuel type is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
    body('features').optional().isArray().withMessage('Features must be an array of strings.'),
  ],
  validateRequest,
  createVehicle
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('category').optional().isIn(VEHICLE_CATEGORIES).withMessage('Invalid vehicle category.'),
    body('pricePerDay').optional().isFloat({ min: 1 }).withMessage('Price per day must be at least $1 USD.'),
    body('promotionalPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Promotional price must be a non-negative number.'),
    body('image').optional().trim().isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Valid HTTP/HTTPS vehicle image URL is required.'),
    body('transmission').optional().isIn(['Automatic', 'Manual']).withMessage('Transmission must be Automatic or Manual.'),
    body('seats').optional().isInt({ min: 1, max: 15 }).withMessage('Seats must be between 1 and 15.'),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean.'),
  ],
  validateRequest,
  updateVehicle
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  [param('id').notEmpty().withMessage('Vehicle ID is required.')],
  validateRequest,
  deleteVehicle
);

export default router;
