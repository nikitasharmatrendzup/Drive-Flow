import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Coupon } from '../models/Coupon.js';
import { Setting } from '../models/Setting.js';
import { Vehicle } from '../models/Vehicle.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateBookingPricing, calculateRentalDays } from '../utils/pricing.js';

const resolveVehicle = async (vehicleId) => {
  if (mongoose.Types.ObjectId.isValid(vehicleId)) {
    const found = await Vehicle.findOne({ _id: vehicleId, isActive: true });
    if (found) return found;
  }
  return Vehicle.findOne({ legacyId: vehicleId, isActive: true });
};

const syncExpiredBookings = async (filter = {}) => {
  await Booking.updateMany(
    {
      ...filter,
      status: 'Upcoming',
      returnDate: { $lt: new Date() },
    },
    { $set: { status: 'Completed' } }
  );
};

const hasOverlappingBooking = async (vehicleObjectId, start, end, excludeBookingId = null) => {
  const query = {
    vehicle: vehicleObjectId,
    status: 'Upcoming',
    pickupDate: { $lt: end },
    returnDate: { $gt: start },
  };
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }
  const overlap = await Booking.exists(query);
  return Boolean(overlap);
};

export const checkAvailability = asyncHandler(async (req, res) => {
  const { vehicleId, pickupDate, returnDate } = req.body;

  const vehicle = await resolveVehicle(vehicleId);
  if (!vehicle) {
    throw new AppError('Vehicle not found or unavailable.', 404);
  }

  // Validates date format and ensures returnDate > pickupDate
  const days = calculateRentalDays(pickupDate, returnDate);
  const start = new Date(pickupDate);
  const end = new Date(returnDate);

  if (start < new Date(Date.now() - 60 * 60 * 1000)) {
    throw new AppError('Pickup date/time cannot be in the past.', 400);
  }

  const overlapping = await hasOverlappingBooking(vehicle._id, start, end);
  const settings = await Setting.getSingleton();
  const pricing = calculateBookingPricing({
    vehicle,
    pickupDate: start,
    returnDate: end,
    taxRate: settings.taxRate,
  });

  res.status(200).json({
    success: true,
    available: !overlapping,
    days,
    pricing,
  });
});

export const createBooking = asyncHandler(async (req, res) => {
  const { vehicleId, pickupDate, returnDate, couponCode, customerDetails } = req.body;

  const settings = await Setting.getSingleton();
  if (settings.maintenanceMode) {
    throw new AppError('Bookings are temporarily paused while the platform is in maintenance mode.', 503);
  }

  const vehicle = await resolveVehicle(vehicleId);
  if (!vehicle) {
    throw new AppError('Vehicle not found or unavailable.', 404);
  }

  const start = new Date(pickupDate);
  const end = new Date(returnDate);
  calculateRentalDays(start, end);

  if (start < new Date(Date.now() - 60 * 60 * 1000)) {
    throw new AppError('Pickup date/time cannot be in the past.', 400);
  }

  const overlapping = await hasOverlappingBooking(vehicle._id, start, end);
  if (overlapping) {
    throw new AppError('Vehicle is already booked for the selected dates.', 409);
  }

  let coupon = null;
  if (couponCode && typeof couponCode === 'string' && couponCode.trim()) {
    coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase() });
    if (!coupon) {
      throw new AppError('Invalid coupon code.', 404);
    }
  }

  const pricing = calculateBookingPricing({
    vehicle,
    pickupDate: start,
    returnDate: end,
    coupon,
    taxRate: settings.taxRate,
  });

  if (coupon) {
    const usageFilter =
      coupon.usageLimit !== null && coupon.usageLimit !== undefined
        ? { _id: coupon._id, usedCount: { $lt: coupon.usageLimit } }
        : { _id: coupon._id };
    const updatedCoupon = await Coupon.updateOne(usageFilter, { $inc: { usedCount: 1 } });
    if (
      coupon.usageLimit !== null &&
      coupon.usageLimit !== undefined &&
      updatedCoupon &&
      updatedCoupon.matchedCount === 0
    ) {
      throw new AppError('This coupon has reached its usage limit.', 400);
    }
  }

  const booking = await Booking.create({
    user: req.user._id,
    vehicle: vehicle._id,
    pickupDate: start,
    returnDate: end,
    days: pricing.days,
    currency: 'USD',
    dailyRate: pricing.dailyRate,
    subtotal: pricing.subtotal,
    discountAmount: pricing.discountAmount,
    taxRate: pricing.taxRate,
    taxAmount: pricing.taxAmount,
    totalAmount: pricing.totalAmount,
    coupon: coupon ? coupon._id : null,
    couponCode: coupon ? coupon.code : null,
    customerDetails,
    paymentMethod: 'Pay at Pickup',
    status: 'Upcoming',
  });

  const populatedBooking = await Booking.findById(booking._id).populate(
    'vehicle',
    'name category image transmission seats fuelType pricePerDay promotionalPrice'
  );

  res.status(201).json({
    success: true,
    booking: populatedBooking,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  await syncExpiredBookings({ user: req.user._id });

  const bookings = await Booking.find({ user: req.user._id })
    .populate('vehicle', 'name category image transmission seats fuelType pricePerDay')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: bookings.length,
    bookings,
  });
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('vehicle', 'name category image transmission seats fuelType pricePerDay')
    .populate('user', 'name email phone');

  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  const bookingUserId = booking.user?._id ?? booking.user;
  const isOwner = bookingUserId?.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to view this booking.', 403);
  }

  res.status(200).json({
    success: true,
    booking,
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  const bookingUserId = booking.user?._id ?? booking.user;
  const isOwner = bookingUserId?.toString() === req.user._id.toString();

  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError(
      'You do not have permission to cancel this booking.',
      403
    );
  }

  if (booking.status !== 'Upcoming') {
    throw new AppError(
      `Only upcoming bookings can be cancelled (current status: ${booking.status}).`,
      400
    );
  }

  booking.status = 'Cancelled';

  await booking.save();

  res.status(200).json({
    success: true,
    booking,
  });
});

export const getAllBookings = asyncHandler(async (req, res) => {
  await syncExpiredBookings();

  const { status } = req.query;
  const filter = {};
  if (status && ['Upcoming', 'Completed', 'Cancelled'].includes(status)) {
    filter.status = status;
  }

  const bookings = await Booking.find(filter)
    .populate('vehicle', 'name category image pricePerDay')
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: bookings.length,
    bookings,
  });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  if (status === 'Upcoming' && booking.status !== 'Upcoming') {
    const vehicleId = booking.vehicle?._id ?? booking.vehicle;
    const overlapping = await hasOverlappingBooking(
      vehicleId,
      booking.pickupDate,
      booking.returnDate,
      booking._id
    );
    if (overlapping) {
      throw new AppError(
        'Cannot mark booking as Upcoming because the vehicle already has an overlapping booking.',
        409
      );
    }
  }

  booking.status = status;
  await booking.save();

  const populated = await Booking.findById(booking._id)
    .populate('vehicle', 'name category image pricePerDay')
    .populate('user', 'name email phone');

  res.status(200).json({
    success: true,
    booking: populated,
  });
});
