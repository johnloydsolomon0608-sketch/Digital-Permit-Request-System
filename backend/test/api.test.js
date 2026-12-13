const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough';
process.env.DATABASE_FILE = ':memory:';
const db = require('../src/db');
const { processExpirations, processReminderQueue } = require('../src/automation');
const app = require('../src/app');

function iso(offsetDays) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}
function manilaIso(offsetDays) {
  const modifier = `${offsetDays >= 0 ? '+' : ''}${offsetDays} days`;

  return db.prepare(
    "SELECT date('now','+8 hours', ?) AS value"
  ).get(modifier).value;
}
async function login(email, password) {
  const r = await request(app).post('/api/auth/login').send({ email, password });
  assert.equal(r.status, 200, 'login should succeed for ' + email);
  return r.body.token;
}
const auth = (token) => ({ Authorization: 'Bearer ' + token });
async function submitPermit(token, overrides) {
  const body = {
    permitType: 'Test Permit',
    purpose: 'Controlled test purpose',
    location: 'Test location',
    startDate: iso(1),
    endDate: iso(30),
    requirements: []
  };
  if (overrides) Object.assign(body, overrides);
  return request(app).post('/api/permits').set(auth(token)).send(body);
}

let studentToken, adminToken, reviewerToken, approverToken, inspectorToken;
let permitId = null;
let otherPermitId = null;

test('GET /health returns ok', async () => {
  const r = await request(app).get('/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.status, 'ok');
});

test('login with wrong password returns 401', async () => {
  const r = await request(app).post('/api/auth/login').send({ email: 'student@permit.local', password: 'wrong' });
  assert.equal(r.status, 401);
});

test('login with missing fields returns 400', async () => {
  const r = await request(app).post('/api/auth/login').send({});
  assert.equal(r.status, 400);
});

test('login with malformed email returns 400', async () => {
  const r = await request(app).post('/api/auth/login').send({ email: 'not-an-email', password: 'x' });
  assert.equal(r.status, 400);
});

test('protected permit list requires authentication', async () => {
  const r = await request(app).get('/api/permits');
  assert.equal(r.status, 401);
});

test('invalid token returns 401', async () => {
  const r = await request(app).get('/api/permits').set(auth('not-a-real-token'));
  assert.equal(r.status, 401);
});

test('login as student and fetch current user', async () => {
  studentToken = await login('student@permit.local', 'ChangeMe_Student123!');
  const r = await request(app).get('/api/auth/me').set(auth(studentToken));
  assert.equal(r.status, 200);
  assert.equal(r.body.user.role, 'requester');
});

test('submit with missing purpose returns 400', async () => {
  const r = await submitPermit(studentToken, { purpose: '' });
  assert.equal(r.status, 400);
});

test('submit with end date before start date returns 400', async () => {
  const r = await submitPermit(studentToken, { startDate: iso(10), endDate: iso(1) });
  assert.equal(r.status, 400);
});

test('submit with malformed date returns 400', async () => {
  const r = await submitPermit(studentToken, { startDate: '2026-13-45', endDate: iso(2) });
  assert.equal(r.status, 400);
});

test('submit with non-array requirements returns 400', async () => {
  const r = await submitPermit(studentToken, { requirements: 'nope' });
  assert.equal(r.status, 400);
});

test('requester submits a valid permit', async () => {
  const r = await submitPermit(studentToken);
  assert.equal(r.status, 201);
  assert.equal(r.body.item.status, 'Submitted');
  assert.ok(Number.isInteger(r.body.item.id));
  permitId = r.body.item.id;
});

test('approver cannot submit a permit (role check)', async () => {
  approverToken = await login('approver@permit.local', 'ChangeMe_Approve123!');
  const r = await submitPermit(approverToken);
  assert.equal(r.status, 403);
});

test('requester sees only own permits', async () => {
  const r = await request(app).get('/api/permits').set(auth(studentToken));
  assert.equal(r.status, 200);
  assert.ok(r.body.items.some((p) => p.id === permitId));
});

test('invalid permit id returns 400', async () => {
  const r = await request(app).get('/api/permits/abc').set(auth(studentToken));
  assert.equal(r.status, 400);
});

test('requester cannot read another requester permit', async () => {
  adminToken = await login('admin@permit.local', 'ChangeMe_Admin123!');
  const r = await submitPermit(adminToken);
  assert.equal(r.status, 201);
  otherPermitId = r.body.item.id;
  const g = await request(app).get('/api/permits/' + otherPermitId).set(auth(studentToken));
  assert.equal(g.status, 403);
  const g2 = await request(app).get('/api/permits/' + permitId).set(auth(studentToken));
  assert.equal(g2.status, 200);
});

test('review with unsupported decision returns 400', async () => {
  reviewerToken = await login('reviewer@permit.local', 'ChangeMe_Review123!');
  const r = await request(app).post('/api/permits/' + permitId + '/review').set(auth(reviewerToken)).send({ decision: 'unknown' });
  assert.equal(r.status, 400);
});

test('revision decision without notes returns 400', async () => {
  const r = await request(app).post('/api/permits/' + permitId + '/review').set(auth(reviewerToken)).send({ decision: 'revision_required' });
  assert.equal(r.status, 400);
});

test('reviewer requests revision', async () => {
  const r = await request(app).post('/api/permits/' + permitId + '/review').set(auth(reviewerToken)).send({ decision: 'revision_required', notes: 'Please add more detail.' });
  assert.equal(r.status, 200);
  assert.equal(r.body.item.status, 'Revision Required');
});

test('resubmit without purpose returns 400', async () => {
  const r = await request(app).patch('/api/permits/' + permitId + '/resubmit').set(auth(studentToken)).send({ location: 'New location' });
  assert.equal(r.status, 400);
});

test('requester resubmits after Revision Required', async () => {
  const r = await request(app).patch('/api/permits/' + permitId + '/resubmit').set(auth(studentToken)).send({ purpose: 'Updated purpose', location: 'Updated location' });
  assert.equal(r.status, 200);
  assert.equal(r.body.item.status, 'Submitted');
});

test('resubmit when not awaiting revision returns 409', async () => {
  const r = await request(app).patch('/api/permits/' + permitId + '/resubmit').set(auth(studentToken)).send({ purpose: 'Again', location: 'Again' });
  assert.equal(r.status, 409);
});

test('reviewer clears the resubmitted request', async () => {
  const r = await request(app).post('/api/permits/' + permitId + '/review').set(auth(reviewerToken)).send({ decision: 'approve_for_officer', notes: 'Requirements met.' });
  assert.equal(r.status, 200);
  assert.equal(r.body.item.status, 'Under Approval');
});

test('reviewing a request that is no longer Submitted returns 409', async () => {
  const r = await request(app).post('/api/permits/' + permitId + '/review').set(auth(reviewerToken)).send({ decision: 'reject', notes: 'Too late' });
  assert.equal(r.status, 409);
});

test('approver issues a cleared request', async () => {
  const r = await request(app).post('/api/permits/' + permitId + '/issue').set(auth(approverToken));
  assert.equal(r.status, 200);
  assert.equal(r.body.item.status, 'Issued');
});

test('issuing again returns 409', async () => {
  const r = await request(app).post('/api/permits/' + permitId + '/issue').set(auth(approverToken));
  assert.equal(r.status, 409);
});

test('inspector updates use status on an issued permit', async () => {
  inspectorToken = await login('inspector@permit.local', 'ChangeMe_Inspect123!');
  const bad = await request(app).patch('/api/permits/' + permitId + '/use-status').set(auth(inspectorToken)).send({ status: 'Bogus' });
  assert.equal(bad.status, 400);
  const r = await request(app).patch('/api/permits/' + permitId + '/use-status').set(auth(inspectorToken)).send({ status: 'In Use' });
  assert.equal(r.status, 200);
  assert.equal(r.body.item.use_status, 'In Use');
});

test('use status on a non-issued permit returns 409', async () => {
  const r = await request(app).patch('/api/permits/' + otherPermitId + '/use-status').set(auth(inspectorToken)).send({ status: 'In Use' });
  assert.equal(r.status, 409);
});

test('requester notifications are scoped to the requester', async () => {
  const r = await request(app)
    .get('/api/notifications')
    .set(auth(studentToken));

  assert.equal(r.status, 200);
  assert.ok(Array.isArray(r.body.items));
  assert.ok(r.body.items.length > 0);

  const studentId = db.prepare(
    'SELECT id FROM users WHERE email=?'
  ).get('student@permit.local').id;

  assert.ok(r.body.items.every(
    (n) => n.user_id === studentId
  ));
});

test('reviewer notifications are scoped to the reviewer', async () => {
  const reviewerId = db.prepare(
    'SELECT id FROM users WHERE email=?'
  ).get('reviewer@permit.local').id;

  const studentId = db.prepare(
    'SELECT id FROM users WHERE email=?'
  ).get('student@permit.local').id;

  db.prepare(`
    INSERT INTO notifications(user_id, message, kind)
    VALUES (?, ?, 'status')
  `).run(reviewerId, 'Reviewer-only test notification');

  const r = await request(app)
    .get('/api/notifications')
    .set(auth(reviewerToken));

  assert.equal(r.status, 200);

  assert.ok(r.body.items.some(
    (n) => n.message === 'Reviewer-only test notification'
  ));

  assert.ok(r.body.items.every(
    (n) => n.user_id === reviewerId
  ));

  assert.ok(r.body.items.every(
    (n) => n.user_id !== studentId
  ));
});

test('requester cannot access audit logs', async () => {
  const r = await request(app).get('/api/audit-logs').set(auth(studentToken));
  assert.equal(r.status, 403);
});

test('admin can access audit logs', async () => {
  const r = await request(app).get('/api/audit-logs').set(auth(adminToken));
  assert.equal(r.status, 200);
  assert.ok(Array.isArray(r.body.items));
});

test('scheduled expiration transitions overdue issued permits', async () => {
  const u = db.prepare('SELECT id FROM users WHERE email=?').get('student@permit.local');
  db.prepare(`INSERT INTO permits(reference_no,requester_id,permit_type,purpose,location,start_date,end_date,requirements_json,status)
              VALUES('DPR-EXP-1',?,'Test','purpose','location',?,?,'[]','Issued')`)
    .run(u.id, iso(-5), iso(-1));
  const n = processExpirations();
  assert.equal(n, 1);
  const p = db.prepare('SELECT * FROM permits WHERE reference_no=?').get('DPR-EXP-1');
  assert.equal(p.status, 'Expired');
  const aud = db.prepare("SELECT * FROM audit_logs WHERE action='AUTO_EXPIRE'").all();
  assert.ok(aud.length >= 1);
  const notes = db.prepare("SELECT * FROM notifications WHERE kind='expiry'").all();
  assert.equal(notes.length, 1);
});

test('scheduled scan creates reminders with correct remaining days', async () => {
  const u = db.prepare(
    'SELECT id FROM users WHERE email=?'
  ).get('student@permit.local');

  const insertPermit = db.prepare(`
    INSERT INTO permits(
      reference_no, requester_id, permit_type, purpose,
      location, start_date, end_date, requirements_json, status
    )
    VALUES(?,?,'Test','purpose','location',?,?,'[]','Issued')
  `);

  const cases = [
    ['DPR-REM-1', 1],
    ['DPR-REM-2', 2],
    ['DPR-REM-3', 3],
    ['DPR-REM-4', 10]
  ];

  for (const [reference, days] of cases) {
    insertPermit.run(
      reference,
      u.id,
      manilaIso(-1),
      manilaIso(days)
    );
  }

  const n = processReminderQueue();
  assert.equal(n, 3);

  const rem = db.prepare(`
    SELECT * FROM notifications
    WHERE kind='expiry-reminder'
    ORDER BY id ASC
  `).all();

  assert.equal(rem.length, 3);

  assert.deepEqual(
    rem.map((item) => item.message),
    [
      'Permit DPR-REM-1 expires in 1 day.',
      'Permit DPR-REM-2 expires in 2 days.',
      'Permit DPR-REM-3 expires in 3 days.'
    ]
  );

  const again = processReminderQueue();
  assert.equal(again, 0);
});