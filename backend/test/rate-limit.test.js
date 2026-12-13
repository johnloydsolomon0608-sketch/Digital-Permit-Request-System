const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough';
process.env.DATABASE_FILE = ':memory:';
const app = require('../src/app');

test('login rate limit returns 429 after 10 requests in the window', async () => {
  const statuses = [];
  for (let i = 0; i < 11; i++) {
    const r = await request(app).post('/api/auth/login').send({});
    statuses.push(r.status);
  }
  assert.equal(statuses.filter((s) => s === 429).length, 1, 'exactly one 429 expected');
  assert.ok(statuses.slice(0, 10).every((s) => s === 400), 'first ten should be 400 (missing fields)');
  assert.equal(statuses[10], 429);
});
