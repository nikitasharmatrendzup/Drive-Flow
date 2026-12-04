import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';
import { Vehicle } from '../models/Vehicle.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const resolveVehicleId = async (vehicleId) => {
  if (mongoose.Types.ObjectId.isValid(vehicleId)) {
    const byId = await Vehicle.findById(vehicleId).select('_id');
    if (byId) return byId._id;
  }
  const byLegacy = await Vehicle.findOne({ legacyId: vehicleId }).select('_id');
  return byLegacy ? byLegacy._id : null;
};

const syncVehicleRating = async (vehicleId) => {
  const stats = await Review.aggregate([
    { $match: { vehicle: new mongoose.Types.ObjectId(vehicleId) } },
    {
      $group: {
        _id: '$vehicle',
        reviewCount: { $sum: 1 },
        averageRating: { $avg: '$rating' },
      },
    },
  ]);

  const reviewCount = stats[0]?.reviewCount || 0;
  const averageRating = stats[0]?.averageRating
    ? Math.round(stats[0].averageRating * 10) / 10
    : 0;

  await Vehicle.findByIdAndUpdate(vehicleId, { reviewCount, averageRating });
};

export const getVehicleReviews = asyncHandler(async (req, res) => {
  const { vehicleId } = req.params;
  const resolvedId = await resolveVehicleId(vehicleId);
  if (!resolvedId) {
    throw new AppError('Vehicle not found.', 404);
  }
  const reviews = await Review.find({ vehicle: resolvedId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: reviews.length,
    reviews,
  });
});

export const createReview = asyncHandler(async (req, res) => {
  const { vehicleId, rating, comment } = req.body;
  const resolvedId = await resolveVehicleId(vehicleId);

  const vehicle = resolvedId
    ? await Vehicle.findOne({ _id: resolvedId, isActive: true })
    : null;
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  const existing = await Review.findOne({ vehicle: vehicle._id, user: req.user._id });
  if (existing) {
    throw new AppError('You have already reviewed this vehicle.', 409);
  }

  const completedBooking = await Booking.findOne({
    user: req.user._id,
    vehicle: vehicle._id,
    status: { $in: ['Completed', 'Upcoming'] },
  });

  const review = await Review.create({
    vehicle: vehicle._id,
    user: req.user._id,
    booking: completedBooking ? completedBooking._id : null,
    rating,
    comment,
  });

  await syncVehicleRating(vehicle._id);

  const populated = await Review.findById(review._id).populate('user', 'name');
  res.status(201).json({ success: true, review: populated });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new AppError('Review not found.', 404);
  }

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to delete this review.', 403);
  }

  const vehicleId = review.vehicle;
  await review.deleteOne();
  await syncVehicleRating(vehicleId);

  res.status(200).json({
    success: true,
    message: 'Review deleted successfully.',
  });
});
