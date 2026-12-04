import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true,
      immutable: true,
    },
    siteName: {
      type: String,
      required: true,
      trim: true,
      default: 'DriveFlow',
    },
    currency: {
      type: String,
      enum: ['USD'],
      default: 'USD',
    },
    currencySymbol: {
      type: String,
      default: '$',
    },
    taxRate: {
      type: Number,
      default: 10,
      min: [0, 'Tax rate cannot be negative'],
      max: [100, 'Tax rate cannot exceed 100%'],
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

settingSchema.statics.getSingleton = async function getSingleton() {
  let settings = await this.findOne({ key: 'global' });
  if (!settings) {
    settings = await this.create({
      key: 'global',
      siteName: 'DriveFlow',
      currency: 'USD',
      currencySymbol: '$',
      taxRate: 10,
      maintenanceMode: false,
    });
  }
  return settings;
};

export const Setting = mongoose.model('Setting', settingSchema);
