import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Vehicle } from '../models/Vehicle.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const findVehicleByIdOrLegacy = async (id, onlyActive = true) => {
  const activeFilter = onlyActive ? { isActive: true } : {};
  if (mongoose.Types.ObjectId.isValid(id)) {
    const byObjectId = await Vehicle.findOne({ _id: id, ...activeFilter });
    if (byObjectId) return byObjectId;
  }
  return Vehicle.findOne({ legacyId: id, ...activeFilter });
};

export const getVehicles = asyncHandler(async (req, res) => {
  const { search, category, transmission, seats, pickupDate, returnDate } = req.query;
  const filter = { isActive: true };

  if (search && typeof search === 'string') {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.name = { $regex: escaped, $options: 'i' };
  }

  if (category && typeof category === 'string') {
    const categories = category.split(',').map((c) => c.trim()).filter(Boolean);
    if (categories.length > 0) {
      filter.category = { $in: categories };
    }
  }

  if (transmission && typeof transmission === 'string') {
    const transmissions = transmission.split(',').map((t) => t.trim()).filter(Boolean);
    if (transmissions.length > 0) {
      filter.transmission = { $in: transmissions };
    }
  }

  if (seats) {
    const seatList = String(seats)
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n));
    if (seatList.length > 0) {
      filter.seats = { $in: seatList };
    }
  }

  if (pickupDate) {
    const start = new Date(pickupDate);
    const end = returnDate
      ? new Date(returnDate)
      : new Date(start.getTime() + 24 * 60 * 60 * 1000);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      throw new AppError('Invalid pickup or return date filter.', 400);
    }

    const overlappingBookings = await Booking.find({
      status: 'Upcoming',
      pickupDate: { $lt: end },
      returnDate: { $gt: start },
    }).distinct('vehicle');

    if (overlappingBookings.length > 0) {
      filter._id = { $nin: overlappingBookings };
    }
  }

  const vehicles = await Vehicle.find(filter).sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    count: vehicles.length,
    vehicles,
  });
});

export const getAllVehiclesAdmin = asyncHandler(async (_req, res) => {
  const vehicles = await Vehicle.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: vehicles.length,
    vehicles,
  });
});

export const getVehicleById = asyncHandler(async (req, res) => {
  const vehicle = await findVehicleByIdOrLegacy(req.params.id, true);
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }
  res.status(200).json({ success: true, vehicle });
});

export const createVehicle = asyncHandler(async (req, res) => {
  const {
    name,
    category,
    pricePerDay,
    promotionalPrice = null,
    image,
    transmission,
    seats,
    fuelType,
    description,
    features = [],
  } = req.body;

  const normalizedPromo =
    promotionalPrice === '' || promotionalPrice === null || promotionalPrice === undefined || Number(promotionalPrice) === 0
      ? null
      : Number(promotionalPrice);

  if (normalizedPromo !== null && normalizedPromo >= Number(pricePerDay)) {
    throw new AppError('Promotional price must be lower than the base price per day.', 400);
  }

  const vehicle = await Vehicle.create({
    name,
    category,
    pricePerDay,
    promotionalPrice: normalizedPromo,
    image,
    transmission,
    seats,
    fuelType,
    description,
    features,
  });

  res.status(201).json({ success: true, vehicle });
});

export const updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findVehicleByIdOrLegacy(req.params.id, false);
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  const allowedFields = [
    'name',
    'category',
    'pricePerDay',
    'promotionalPrice',
    'image',
    'transmission',
    'seats',
    'fuelType',
    'description',
    'features',
    'isActive',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === 'promotionalPrice') {
        const val = req.body.promotionalPrice;
        vehicle.promotionalPrice =
          val === '' || val === null || Number(val) === 0 ? null : Number(val);
      } else {
        vehicle[field] = req.body[field];
      }
    }
  }

  if (
    vehicle.promotionalPrice !== null &&
    vehicle.promotionalPrice !== undefined &&
    Number(vehicle.promotionalPrice) >= Number(vehicle.pricePerDay)
  ) {
    throw new AppError('Promotional price must be lower than the base price per day.', 400);
  }

  await vehicle.save();
  res.status(200).json({ success: true, vehicle });
});

export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findVehicleByIdOrLegacy(req.params.id, false);
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  const hasBookings = await Booking.exists({ vehicle: vehicle._id });
  if (hasBookings) {
    vehicle.isActive = false;
    await vehicle.save();
    return res.status(200).json({
      success: true,
      message: 'Vehicle archived because it has existing booking history.',
      vehicle,
    });
  }

  await vehicle.deleteOne();
  return res.status(200).json({
    success: true,
    message: 'Vehicle deleted permanently.',
  });
});
