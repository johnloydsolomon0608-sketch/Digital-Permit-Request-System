const test=require('node:test');
const assert=require('node:assert/strict');
const request=require('supertest');
process.env.JWT_SECRET='test-only-secret-that-is-long-enough';
process.env.DATABASE_FILE=':memory:';
const app=require('../src/app');

test('health endpoint responds',async()=>{
  const r=await request(app).get('/health');
  assert.equal(r.status,200);
  assert.equal(r.body.status,'ok');
});
test('login rejects invalid credentials',async()=>{
  const r=await request(app).post('/api/auth/login').send({email:'student@permit.local',password:'wrong'});
  assert.equal(r.status,401);
});
test('protected permit list requires authentication',async()=>{
  const r=await request(app).get('/api/permits');
  assert.equal(r.status,401);
});
