import { Coupon } from '../models/Coupon.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateCouponDiscount } from '../utils/pricing.js';

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;

  const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });
  if (!coupon) {
    throw new AppError('Coupon code not found.', 404);
  }

  const discountAmount = calculateCouponDiscount(coupon, Number(subtotal));

  res.status(200).json({
    success: true,
    coupon: {
      id: coupon._id,
      code: coupon.code,
      type: coupon.type,
      discount: coupon.discount,
      minAmount: coupon.minAmount,
    },
    discountAmount,
    currency: 'USD',
  });
});

export const getCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: coupons.length,
    coupons,
  });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const { code, type, discount, minAmount = 0, expiryDate, active = true, usageLimit = null } = req.body;
  const normalizedUsageLimit =
    usageLimit === '' || usageLimit === null || usageLimit === undefined ? null : Number(usageLimit);

  const coupon = await Coupon.create({
    code,
    type,
    discount,
    minAmount,
    expiryDate,
    active,
    usageLimit: normalizedUsageLimit,
  });

  res.status(201).json({ success: true, coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found.', 404);
  }

  const allowedFields = ['code', 'type', 'discount', 'minAmount', 'expiryDate', 'active', 'usageLimit'];
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === 'usageLimit') {
        const val = req.body.usageLimit;
        coupon.usageLimit = val === '' || val === null ? null : Number(val);
      } else {
        coupon[field] = req.body[field];
      }
    }
  }

  await coupon.save();
  res.status(200).json({ success: true, coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Coupon deleted successfully.',
  });
});
