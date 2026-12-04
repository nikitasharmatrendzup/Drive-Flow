import mongoose from 'mongoose';

export const VEHICLE_CATEGORIES = ['Economy', 'Sedan', 'SUV', 'Luxury', 'Sports', 'Electric'];

const vehicleSchema = new mongoose.Schema(
  {
    legacyId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: [true, 'Vehicle name is required'],
      trim: true,
      maxlength: [120, 'Vehicle name cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: VEHICLE_CATEGORIES,
        message: 'Invalid vehicle category',
      },
      index: true,
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Price per day in USD is required'],
      min: [1, 'Price per day must be at least $1 USD'],
    },
    promotionalPrice: {
      type: Number,
      default: null,
      min: [0, 'Promotional price cannot be negative'],
    },
    image: {
      type: String,
      required: [true, 'Vehicle image URL is required'],
      trim: true,
    },
    transmission: {
      type: String,
      required: [true, 'Transmission type is required'],
      enum: ['Automatic', 'Manual'],
    },
    seats: {
      type: Number,
      required: [true, 'Seat count is required'],
      min: [1, 'Seats must be at least 1'],
      max: [15, 'Seats cannot exceed 15'],
    },
    fuelType: {
      type: String,
      required: [true, 'Fuel type is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    features: {
      type: [String],
      default: [],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

vehicleSchema.index({ category: 1, isActive: 1 });
vehicleSchema.index({ name: 'text' });

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
