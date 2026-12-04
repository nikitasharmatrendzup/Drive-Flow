import test from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'test_jwt_secret_key_for_unit_tests_at_least_32_chars';
process.env.NODE_ENV = 'test';

const { authorize } = await import('../src/middleware/roleMiddleware.js');
const { sanitizeRequest } = await import('../src/middleware/validateMiddleware.js');
const { generateToken, verifyToken } = await import('../src/utils/generateToken.js');
const { User } = await import('../src/models/User.js');
const { Coupon } = await import('../src/models/Coupon.js');

test('generateToken and verifyToken preserve user id and role', () => {
  const token = generateToken({ _id: '507f1f77bcf86cd799439011', role: 'admin' });
  const decoded = verifyToken(token);
  assert.equal(decoded.id, '507f1f77bcf86cd799439011');
  assert.equal(decoded.role, 'admin');
});

test('authorize middleware enforces role-based access control', () => {
  const adminOnly = authorize('admin');

  let nextErr = null;
  adminOnly({ user: { role: 'customer' } }, {}, (err) => {
    nextErr = err;
  });
  assert.equal(nextErr.statusCode, 403);

  let passedErr = null;
  adminOnly({ user: { role: 'admin' } }, {}, (err) => {
    passedErr = err;
  });
  assert.equal(passedErr, undefined);
});

test('sanitizeRequest strips MongoDB $-operators, dotted keys, and prototype keys', () => {
  const req = {
    body: JSON.parse('{"email":"user@example.com","$where":"malicious()","nested":{"$ne":""},"__proto__":{"polluted":true}}'),
    query: {
      category: 'SUV',
      $gt: '0',
    },
    params: {
      id: '123',
      $ne: 'bad',
    },
  };

  sanitizeRequest(req, {}, () => {});

  assert.equal(req.body.email, 'user@example.com');
  assert.equal('$where' in req.body, false);
  assert.equal('$ne' in req.body.nested, false);
  assert.equal(Object.hasOwn(req.body, '__proto__'), false);
  assert.equal(req.query.category, 'SUV');
  assert.equal('$gt' in req.query, false);
  assert.equal('$ne' in req.params, false);
});

test('User JSON transform omits password and Coupon rejects >100% as ValidationError', async () => {
  const userDoc = new User({
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashed_secret_value',
  });
  const serialized = userDoc.toJSON();
  assert.equal('password' in serialized, false);

  const invalidCoupon = new Coupon({
    code: 'BAD150',
    type: 'percentage',
    discount: 150,
    expiryDate: new Date('2027-12-31T00:00:00Z'),
  });
  await assert.rejects(() => invalidCoupon.validate(), (err) => err.name === 'ValidationError');
});
