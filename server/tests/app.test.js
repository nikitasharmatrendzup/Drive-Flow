import test from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'test_jwt_secret_key_for_unit_tests_at_least_32_chars';
process.env.NODE_ENV = 'test';

const { createApp } = await import('../src/app.js');

const startEphemeralServer = async () => {
  const app = createApp();
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
};

test('GET /api/health returns USD service status', async () => {
  const { server, baseUrl } = await startEphemeralServer();
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.currency, 'USD');
    assert.equal('database' in body, true);
    assert.equal(typeof body.uptime, 'number');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Unknown route returns 404 JSON payload', async () => {
  const { server, baseUrl } = await startEphemeralServer();
  try {
    const res = await fetch(`${baseUrl}/api/non-existent-route`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.success, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const { server, baseUrl } = await startEphemeralServer();
  try {
    const endpoints = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'GET', path: '/api/bookings/my' },
      { method: 'GET', path: '/api/admin/stats' },
      { method: 'GET', path: '/api/customers' },
      { method: 'GET', path: '/api/coupons' },
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(res.status, 401, `Expected 401 for ${ep.method} ${ep.path}`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Validation middleware rejects invalid registration and contact payloads with 400', async () => {
  const { server, baseUrl } = await startEphemeralServer();
  try {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' }),
    });
    assert.equal(regRes.status, 400);

    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'John', email: 'bad', subject: '', message: 'hi' }),
    });
    assert.equal(contactRes.status, 400);

    const malformedRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email": "bad-json"',
    });
    assert.equal(malformedRes.status, 400);
    const malformedBody = await malformedRes.json();
    assert.equal(malformedBody.success, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
