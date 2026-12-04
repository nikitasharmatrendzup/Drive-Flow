import { AppError } from './AppError.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Rounds a monetary value to 2 decimal places in USD.
 */
export const roundUSD = (amount) => {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
};

/**
 * Calculates billable rental days between pickup and return timestamps.
 * Enforces a minimum of 1 billable day and rejects invalid date ranges.
 */
export const calculateRentalDays = (pickupDate, returnDate) => {
  const start = new Date(pickupDate);
  const end = new Date(returnDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new AppError('Invalid pickup or return date.', 400);
  }

  if (end <= start) {
    throw new AppError('Return date/time must be after pickup date/time.', 400);
  }

  const diffDays = Math.ceil((end.getTime() - start.getTime()) / MS_PER_DAY);
  return Math.max(1, diffDays);
};

/**
 * Validates a coupon against a USD subtotal and returns the USD discount amount.
 */
export const calculateCouponDiscount = (coupon, subtotalUSD, now = new Date()) => {
  if (!coupon) return 0;

  if (!coupon.active) {
    throw new AppError('This coupon is no longer active.', 400);
  }

  if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
    throw new AppError('This coupon has expired.', 400);
  }

  if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('This coupon has reached its usage limit.', 400);
  }

  if (subtotalUSD < coupon.minAmount) {
    throw new AppError(
      `Minimum booking subtotal of $${coupon.minAmount.toFixed(2)} USD is required for this coupon.`,
      400
    );
  }

  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = (subtotalUSD * coupon.discount) / 100;
  } else if (coupon.type === 'fixed') {
    discount = coupon.discount;
  }

  return roundUSD(Math.min(discount, subtotalUSD));
};

/**
 * Computes full USD booking pricing breakdown (rate, days, subtotal, discount, tax, total).
 */
export const calculateBookingPricing = ({
  vehicle,
  pickupDate,
  returnDate,
  coupon = null,
  taxRate = 10,
  now = new Date(),
}) => {
  const days = calculateRentalDays(pickupDate, returnDate);

  const hasPromo =
    vehicle.promotionalPrice !== null &&
    vehicle.promotionalPrice !== undefined &&
    Number(vehicle.promotionalPrice) > 0 &&
    Number(vehicle.promotionalPrice) < Number(vehicle.pricePerDay);

  const dailyRate = roundUSD(hasPromo ? vehicle.promotionalPrice : vehicle.pricePerDay);
  const subtotal = roundUSD(dailyRate * days);
  const discountAmount = calculateCouponDiscount(coupon, subtotal, now);
  const taxableAmount = roundUSD(Math.max(0, subtotal - discountAmount));
  const safeTaxRate = Math.max(0, Number(taxRate) || 0);
  const taxAmount = roundUSD((taxableAmount * safeTaxRate) / 100);
  const totalAmount = roundUSD(taxableAmount + taxAmount);

  return {
    currency: 'USD',
    days,
    dailyRate,
    subtotal,
    discountAmount,
    taxRate: safeTaxRate,
    taxAmount,
    totalAmount,
  };
};
