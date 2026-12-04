import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingPricing,
  calculateCouponDiscount,
  calculateRentalDays,
  roundUSD,
} from '../src/utils/pricing.js';

test('calculateRentalDays calculates integer days with minimum of 1 day', () => {
  assert.equal(
    calculateRentalDays('2026-12-01T10:00:00Z', '2026-12-01T16:00:00Z'),
    1
  );
  assert.equal(
    calculateRentalDays('2026-12-01T10:00:00Z', '2026-12-04T10:00:00Z'),
    3
  );
  assert.throws(() => calculateRentalDays('2026-12-04T10:00:00Z', '2026-12-01T10:00:00Z'));
  assert.throws(() => calculateRentalDays('invalid', '2026-12-01T10:00:00Z'));
});

test('calculateBookingPricing applies USD rate, WELCOME10 coupon, and 10% tax', () => {
  const vehicle = { pricePerDay: 85, promotionalPrice: null };
  const coupon = {
    code: 'WELCOME10',
    type: 'percentage',
    discount: 10,
    minAmount: 100,
    expiryDate: new Date('2027-12-31T23:59:59Z'),
    active: true,
    usageLimit: null,
    usedCount: 0,
  };

  const result = calculateBookingPricing({
    vehicle,
    pickupDate: '2026-12-01T10:00:00Z',
    returnDate: '2026-12-03T10:00:00Z',
    coupon,
    taxRate: 10,
    now: new Date('2026-11-30T00:00:00Z'),
  });

  // 2 days * $85 = $170; 10% discount = $17; taxable = $153; 10% tax = $15.30; total = $168.30
  assert.deepEqual(result, {
    currency: 'USD',
    days: 2,
    dailyRate: 85,
    subtotal: 170,
    discountAmount: 17,
    taxRate: 10,
    taxAmount: 15.3,
    totalAmount: 168.3,
  });
});

test('calculateBookingPricing uses promotionalPrice when valid and applies MINUS50 fixed coupon', () => {
  const vehicle = { pricePerDay: 130, promotionalPrice: 110 };
  const coupon = {
    code: 'MINUS50',
    type: 'fixed',
    discount: 50,
    minAmount: 200,
    expiryDate: new Date('2027-12-31T23:59:59Z'),
    active: true,
    usageLimit: null,
    usedCount: 0,
  };

  const result = calculateBookingPricing({
    vehicle,
    pickupDate: '2026-12-01T10:00:00Z',
    returnDate: '2026-12-03T10:00:00Z',
    coupon,
    taxRate: 10,
    now: new Date('2026-11-30T00:00:00Z'),
  });

  // 2 days * $110 = $220; -$50 = $170; +10% tax ($17) = $187
  assert.equal(result.dailyRate, 110);
  assert.equal(result.subtotal, 220);
  assert.equal(result.discountAmount, 50);
  assert.equal(result.taxAmount, 17);
  assert.equal(result.totalAmount, 187);
});

test('calculateCouponDiscount rejects below-minimum, inactive, and expired coupons', () => {
  const baseCoupon = {
    code: 'WELCOME10',
    type: 'percentage',
    discount: 10,
    minAmount: 100,
    expiryDate: new Date('2027-12-31T23:59:59Z'),
    active: true,
    usageLimit: null,
    usedCount: 0,
  };

  assert.throws(
    () => calculateCouponDiscount(baseCoupon, 85, new Date('2026-11-30T00:00:00Z')),
    /Minimum booking subtotal/
  );
  assert.throws(
    () => calculateCouponDiscount({ ...baseCoupon, active: false }, 150, new Date('2026-11-30T00:00:00Z')),
    /no longer active/
  );
  assert.throws(
    () =>
      calculateCouponDiscount(
        { ...baseCoupon, expiryDate: new Date('2025-01-01T00:00:00Z') },
        150,
        new Date('2026-11-30T00:00:00Z')
      ),
    /expired/
  );
  assert.equal(roundUSD(12.345), 12.35);
});
