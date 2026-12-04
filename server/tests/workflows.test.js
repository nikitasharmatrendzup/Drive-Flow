import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

process.env.JWT_SECRET = 'test_jwt_secret_key_for_unit_tests_at_least_32_chars';
process.env.NODE_ENV = 'test';

const { createApp } = await import('../src/app.js');
const { generateToken } = await import('../src/utils/generateToken.js');
const { User } = await import('../src/models/User.js');
const { Vehicle } = await import('../src/models/Vehicle.js');
const { Booking } = await import('../src/models/Booking.js');
const { Coupon } = await import('../src/models/Coupon.js');
const { Review } = await import('../src/models/Review.js');
const { ContactMessage } = await import('../src/models/ContactMessage.js');
const { Setting } = await import('../src/models/Setting.js');

const ADMIN_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');
const USER_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439012');
const OTHER_USER_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439099');
const VEHICLE_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439013');
const BOOKING_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439014');
const COUPON_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439015');
const REVIEW_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439016');
const MSG_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439017');

const makeQuery = (result) => ({
  select() { return this; },
  sort() { return this; },
  limit() { return this; },
  populate() { return this; },
  distinct: async () => result,
  then(resolve, reject) {
    return Promise.resolve(result).then(resolve, reject);
  },
});

const startServer = async () => {
  const app = createApp();
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
};

test('End-to-end API workflows: Auth, RBAC, Vehicles, Bookings, Coupons, Reviews, Contact, Admin', async (t) => {
  const adminUser = {
    _id: ADMIN_ID,
    name: 'DriveFlow Admin',
    email: 'admin@driveflow.com',
    phone: '800-555-0198',
    driverLicense: '',
    role: 'admin',
    status: 'Active',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    comparePassword: async (pw) => pw === 'AdminPass123!',
    save: async function save() { return this; },
  };

  const customerUser = {
    _id: USER_ID,
    name: 'John Doe',
    email: 'john@example.com',
    phone: '555-0100',
    driverLicense: 'DL-9988',
    role: 'customer',
    status: 'Active',
    createdAt: new Date('2026-02-01T00:00:00Z'),
    comparePassword: async (pw) => pw === 'CustomerPass123!',
    save: async function save() { return this; },
  };

  const sampleVehicle = {
    _id: VEHICLE_ID,
    legacyId: 'v1',
    name: 'Tesla Model 3',
    category: 'Electric',
    pricePerDay: 85,
    promotionalPrice: null,
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Electric',
    description: 'Minimalist EV sedan.',
    features: ['Autopilot'],
    averageRating: 0,
    reviewCount: 0,
    isActive: true,
    save: async function save() { return this; },
    deleteOne: async function del() { return { deletedCount: 1 }; },
  };

  const sampleCoupon = {
    _id: COUPON_ID,
    code: 'WELCOME10',
    type: 'percentage',
    discount: 10,
    minAmount: 100,
    expiryDate: new Date('2027-12-31T23:59:59Z'),
    active: true,
    usageLimit: null,
    usedCount: 0,
    save: async function save() { return this; },
  };

  const sampleSetting = {
    key: 'global',
    siteName: 'DriveFlow',
    currency: 'USD',
    currencySymbol: '$',
    taxRate: 10,
    maintenanceMode: false,
    save: async function save() { return this; },
  };

  const sampleBooking = {
    _id: BOOKING_ID,
    referenceId: 'BKG-TEST1234',
    user: customerUser,
    vehicle: sampleVehicle,
    pickupDate: new Date(Date.now() + 86400000),
    returnDate: new Date(Date.now() + 86400000 * 3),
    days: 2,
    currency: 'USD',
    dailyRate: 85,
    subtotal: 170,
    discountAmount: 17,
    taxRate: 10,
    taxAmount: 15.3,
    totalAmount: 168.3,
    coupon: COUPON_ID,
    couponCode: 'WELCOME10',
    customerDetails: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '555-0100',
      license: 'DL-9988',
      specialRequests: '',
    },
    paymentMethod: 'Pay at Pickup',
    status: 'Upcoming',
    createdAt: new Date(),
    save: async function save() { return this; },
  };

  const otherCustomer = {
    _id: OTHER_USER_ID,
    name: 'Other User',
    email: 'other@example.com',
    role: 'customer',
    status: 'Active',
  };

  // Stub Mongoose methods cleanly
  t.mock.method(User, 'findById', (id) => {
    const str = String(id);
    if (str === String(ADMIN_ID)) return makeQuery(adminUser);
    if (str === String(USER_ID)) return makeQuery(customerUser);
    if (str === String(OTHER_USER_ID)) return makeQuery(otherCustomer);
    return makeQuery(null);
  });
  t.mock.method(User, 'findOne', (query) => {
    if (query.email === 'admin@driveflow.com') return makeQuery(adminUser);
    if (query.email === 'john@example.com') return makeQuery(customerUser);
    if (query._id && String(query._id) === String(USER_ID)) return makeQuery(customerUser);
    return makeQuery(null);
  });
  t.mock.method(User, 'create', async (doc) => ({ ...customerUser, ...doc, _id: USER_ID }));
  t.mock.method(User, 'find', () => makeQuery([customerUser]));
  t.mock.method(User, 'countDocuments', async () => 1);

  t.mock.method(Setting, 'getSingleton', async () => sampleSetting);

  t.mock.method(Vehicle, 'find', () => makeQuery([sampleVehicle]));
  t.mock.method(Vehicle, 'findOne', (q) => {
    if (q._id && String(q._id) === String(VEHICLE_ID)) return makeQuery(sampleVehicle);
    if (q.legacyId === 'v1') return makeQuery(sampleVehicle);
    return makeQuery(null);
  });
  t.mock.method(Vehicle, 'findById', () => makeQuery(sampleVehicle));
  t.mock.method(Vehicle, 'create', async (doc) => ({ ...sampleVehicle, ...doc }));
  t.mock.method(Vehicle, 'findByIdAndUpdate', async () => sampleVehicle);
  t.mock.method(Vehicle, 'countDocuments', async () => 1);

  let overlapFlag = false;
  t.mock.method(Booking, 'exists', async () => (overlapFlag ? { _id: BOOKING_ID } : null));
  t.mock.method(Booking, 'updateMany', async () => ({ modifiedCount: 0 }));
  t.mock.method(Booking, 'find', () => makeQuery([sampleBooking]));
  t.mock.method(Booking, 'findOne', () => makeQuery(sampleBooking));
  t.mock.method(Booking, 'findById', () => makeQuery(sampleBooking));
  t.mock.method(Booking, 'create', async () => sampleBooking);
  t.mock.method(Booking, 'countDocuments', async () => 1);
  t.mock.method(Booking, 'aggregate', async () => [{ _id: null, totalRevenue: 168.3 }]);

  t.mock.method(Coupon, 'findOne', async ({ code }) => (code === 'WELCOME10' ? sampleCoupon : null));
  t.mock.method(Coupon, 'find', () => makeQuery([sampleCoupon]));
  t.mock.method(Coupon, 'findById', () => makeQuery(sampleCoupon));
  t.mock.method(Coupon, 'findByIdAndDelete', async () => sampleCoupon);
  t.mock.method(Coupon, 'create', async (doc) => ({ ...sampleCoupon, ...doc }));
  t.mock.method(Coupon, 'updateOne', async () => ({ modifiedCount: 1 }));

  const sampleReview = {
    _id: REVIEW_ID,
    vehicle: VEHICLE_ID,
    user: USER_ID,
    rating: 5,
    comment: 'Smooth ride and instant torque!',
    createdAt: new Date(),
    deleteOne: async () => ({ deletedCount: 1 }),
  };
  t.mock.method(Review, 'find', () => makeQuery([sampleReview]));
  t.mock.method(Review, 'findOne', async () => null);
  t.mock.method(Review, 'create', async () => sampleReview);
  t.mock.method(Review, 'findById', () => makeQuery(sampleReview));
  t.mock.method(Review, 'aggregate', async () => [{ _id: VEHICLE_ID, reviewCount: 1, averageRating: 5 }]);

  const sampleMsg = {
    _id: MSG_ID,
    name: 'Alice',
    email: 'alice@example.com',
    subject: 'Question',
    message: 'Do you offer airport pickup?',
    status: 'New',
    adminNotes: '',
    createdAt: new Date(),
    save: async function save() { return this; },
  };
  t.mock.method(ContactMessage, 'create', async () => sampleMsg);
  t.mock.method(ContactMessage, 'find', () => makeQuery([sampleMsg]));
  t.mock.method(ContactMessage, 'findById', async () => sampleMsg);
  t.mock.method(ContactMessage, 'countDocuments', async () => 1);

  const { server, baseUrl } = await startServer();
  const customerToken = generateToken(customerUser);
  const otherCustomerToken = generateToken(otherCustomer);
  const adminToken = generateToken(adminUser);

  try {
    // 1. Customer login & Admin login RBAC
    const custLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'john@example.com', password: 'CustomerPass123!' }),
    });
    assert.equal(custLogin.status, 200);
    const custLoginData = await custLogin.json();
    assert.equal(custLoginData.user.role, 'customer');

    const forbiddenAdminLogin = await fetch(`${baseUrl}/api/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'john@example.com', password: 'CustomerPass123!' }),
    });
    assert.equal(forbiddenAdminLogin.status, 403);

    const okAdminLogin = await fetch(`${baseUrl}/api/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@driveflow.com', password: 'AdminPass123!' }),
    });
    assert.equal(okAdminLogin.status, 200);

    // 2. Customer profile & password change
    const profRes = await fetch(`${baseUrl}/api/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({ name: 'John Updated', phone: '555-9999' }),
    });
    assert.equal(profRes.status, 200);

    // 3. Vehicles list & single-date filter
    const vehRes = await fetch(`${baseUrl}/api/vehicles?pickupDate=2026-12-10T10:00:00Z`);
    assert.equal(vehRes.status, 200);
    const vehBody = await vehRes.json();
    assert.equal(vehBody.count, 1);

    // 4. Availability check & Coupon validation & Create booking
    const pickupISO = new Date(Date.now() + 86400000).toISOString();
    const returnISO = new Date(Date.now() + 86400000 * 3).toISOString();

    const availRes = await fetch(`${baseUrl}/api/bookings/check-availability`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vehicleId: String(VEHICLE_ID), pickupDate: pickupISO, returnDate: returnISO }),
    });
    assert.equal(availRes.status, 200);
    const availBody = await availRes.json();
    assert.equal(availBody.available, true);
    assert.equal(availBody.pricing.currency, 'USD');

    const couponRes = await fetch(`${baseUrl}/api/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({ code: 'WELCOME10', subtotal: 170 }),
    });
    assert.equal(couponRes.status, 200);
    const couponBody = await couponRes.json();
    assert.equal(couponBody.discountAmount, 17);

    const bookRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({
        vehicleId: String(VEHICLE_ID),
        pickupDate: pickupISO,
        returnDate: returnISO,
        couponCode: 'WELCOME10',
        customerDetails: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '555-0100',
          license: 'DL-9988',
        },
      }),
    });
    assert.equal(bookRes.status, 201);
    const bookBody = await bookRes.json();
    assert.equal(bookBody.booking.totalAmount, 168.3);

    // Overlap returns 409
    overlapFlag = true;
    const overlapRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({
        vehicleId: String(VEHICLE_ID),
        pickupDate: pickupISO,
        returnDate: returnISO,
        customerDetails: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '555-0100',
          license: 'DL-9988',
        },
      }),
    });
    assert.equal(overlapRes.status, 409);
    overlapFlag = false;

    // 5. Maintenance mode blocks bookings with 503
    sampleSetting.maintenanceMode = true;
    const maintRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({
        vehicleId: String(VEHICLE_ID),
        pickupDate: pickupISO,
        returnDate: returnISO,
        customerDetails: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '555-0100',
          license: 'DL-9988',
        },
      }),
    });
    assert.equal(maintRes.status, 503);
    sampleSetting.maintenanceMode = false;

    // 6. Reviews & Contact
    const revRes = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({
        vehicleId: String(VEHICLE_ID),
        rating: 5,
        comment: 'Smooth ride and instant torque!',
      }),
    });
    assert.equal(revRes.status, 201);

    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice',
        email: 'alice@example.com',
        subject: 'Question',
        message: 'Do you offer airport pickup?',
      }),
    });
    assert.equal(contactRes.status, 201);

    // 7. Admin endpoints reject customer (403) and succeed for admin (200)
    const custDenied = await fetch(`${baseUrl}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert.equal(custDenied.status, 403);

    const adminStats = await fetch(`${baseUrl}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminStats.status, 200);
    const statsBody = await adminStats.json();
    assert.equal(statsBody.stats.currency, 'USD');
    assert.equal(statsBody.stats.totalRevenue, 168.3);

    const adminMsgPatch = await fetch(`${baseUrl}/api/contact/${MSG_ID}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'Resolved', adminNotes: 'Replied via email.' }),
    });
    assert.equal(adminMsgPatch.status, 200);

    // 8. Admin vehicle CRUD, customer status, coupon CRUD, settings update, and booking cancel
    const adminCreateVehicle = await fetch(`${baseUrl}/api/vehicles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Porsche Taycan',
        category: 'Electric',
        pricePerDay: 195,
        promotionalPrice: 175,
        image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e',
        transmission: 'Automatic',
        seats: 4,
        fuelType: 'Electric',
        description: 'All-electric luxury sports sedan.',
      }),
    });
    assert.equal(adminCreateVehicle.status, 201);

    const adminCustomersRes = await fetch(`${baseUrl}/api/customers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminCustomersRes.status, 200);

    const adminCouponCreate = await fetch(`${baseUrl}/api/coupons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        code: 'SUMMER20',
        type: 'percentage',
        discount: 20,
        minAmount: 100,
        expiryDate: '2027-12-31T23:59:59.000Z',
      }),
    });
    assert.equal(adminCouponCreate.status, 201);

    const settingsUpdate = await fetch(`${baseUrl}/api/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ siteName: 'DriveFlow', taxRate: 8, maintenanceMode: false }),
    });
    assert.equal(settingsUpdate.status, 200);
    const settingsBody = await settingsUpdate.json();
    assert.equal(settingsBody.settings.currency, 'USD');
    assert.equal(settingsBody.settings.taxRate, 8);

    const myBookingsRes = await fetch(`${baseUrl}/api/bookings/my`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert.equal(myBookingsRes.status, 200);

    const cancelRes = await fetch(`${baseUrl}/api/bookings/${BOOKING_ID}/cancel`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert.equal(cancelRes.status, 200);
    const cancelBody = await cancelRes.json();
    assert.equal(cancelBody.booking.status, 'Cancelled');

    // 9. Security & integrity checks: IDOR on GET /api/bookings/:id, invalid image URL, overlap on reactivate
    const ownerViewRes = await fetch(`${baseUrl}/api/bookings/${BOOKING_ID}`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert.equal(ownerViewRes.status, 200);

    const otherViewRes = await fetch(`${baseUrl}/api/bookings/${BOOKING_ID}`, {
      headers: { Authorization: `Bearer ${otherCustomerToken}` },
    });
    assert.equal(otherViewRes.status, 403);

    const badVehicleImgRes = await fetch(`${baseUrl}/api/vehicles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Bad URL Car',
        category: 'Sedan',
        pricePerDay: 50,
        image: 'javascript:alert(1)',
        transmission: 'Automatic',
        seats: 5,
        fuelType: 'Gasoline',
        description: 'Invalid URL scheme test.',
      }),
    });
    assert.equal(badVehicleImgRes.status, 400);

    sampleBooking.status = 'Cancelled';
    overlapFlag = true;
    const reactivateConflictRes = await fetch(`${baseUrl}/api/bookings/${BOOKING_ID}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'Upcoming' }),
    });
    assert.equal(reactivateConflictRes.status, 409);
    overlapFlag = false;
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
