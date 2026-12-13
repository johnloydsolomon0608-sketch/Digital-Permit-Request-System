const express = require('express');
const bcrypt = require('bcryptjs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const db = require('./db');
const { signToken, authenticate, allow } = require('./security');
const { queueNotification } = require('./automation');

const app = express();
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});
// Structured request logging: JSON lines with method/path/status/response time.
// Never logs headers, cookies or request bodies (they may contain credentials).
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(JSON.stringify({
      level: 'info',
      event: 'http_request',
      method: req.method,
      path: req.path,
      status: res.statusCode,
      responseTimeMs: Date.now() - start
    }));
  });
  next();
});
app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'OPTIONS'
}));
app.use('/api', (req, res, next) => {
  const origins = (process.env.CORS_ORIGIN || 'http://localhost:5000').split(',').map(x => x.trim());
  const origin = req.headers.origin;
  if (origin && origins.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'digital-permit-api', time: new Date().toISOString() }));
const openapi = YAML.load(require('node:path').join(__dirname, '../docs/openapi.yaml'));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

function audit(actor, action, id, detail = {}) {
  db.prepare(`INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,detail) VALUES(?,?, 'permit', ?,?)`)
    .run(actor || null, action, id, JSON.stringify(detail));
}
function validDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return false;
  }

  const parsed = new Date(`${s}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === s;
}
function safePermit(row) {
  if (!row) return row;
  return { ...row, requirements: JSON.parse(row.requirements_json || '[]') };
}
function getPermit(id) { return db.prepare('SELECT * FROM permits WHERE id=?').get(id); }
function parseId(raw) {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.post('/api/auth/login', (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password || email.length > 254 || password.length > 128 ||
      !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Valid email and password are required.' });
  }
  const user = db.prepare('SELECT * FROM users WHERE email=? AND active=1').get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ error: 'Invalid email or password.' });
  const token = signToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});
app.get('/api/auth/me', authenticate, (req, res) => res.json({ user: req.user }));

app.get('/api/permits', authenticate, (req, res) => {
  let rows;
  if (req.user.role === 'requester') rows = db.prepare('SELECT * FROM permits WHERE requester_id=? ORDER BY id DESC').all(req.user.id);
  else rows = db.prepare('SELECT * FROM permits ORDER BY id DESC').all();
  res.json({ items: rows.map(safePermit) });
});
app.post('/api/permits', authenticate, allow('requester', 'admin'), (req, res) => {
  const b = req.body || {};
  const permitType = String(b.permitType || '').trim();
  const purpose = String(b.purpose || '').trim();
  const location = String(b.location || '').trim();
  const startDate = b.startDate, endDate = b.endDate;
  let requirements = [];
  if (b.requirements !== undefined) {
    if (!Array.isArray(b.requirements)) return res.status(400).json({ error: 'Requirements must be an array.' });
    requirements = b.requirements.map(x => String(x).trim()).filter(Boolean).slice(0, 20);
  }
  if (!permitType || permitType.length > 100 || !purpose || purpose.length > 1000 || !location || location.length > 200 ||
      !validDate(startDate) || !validDate(endDate) || endDate < startDate) {
    return res.status(400).json({ error: 'Complete all fields and provide a valid permit date range.' });
  }
  const referenceNo = `DPR-${new Date().getFullYear()}-${Date.now().toString().slice(-7)}`;
  const info = db.prepare(`INSERT INTO permits(reference_no,requester_id,permit_type,purpose,location,start_date,end_date,requirements_json)
    VALUES(?,?,?,?,?,?,?,?)`).run(referenceNo, req.user.id, permitType, purpose, location, startDate, endDate, JSON.stringify(requirements));
  audit(req.user.id, 'SUBMIT', info.lastInsertRowid, { referenceNo });
  queueNotification(req.user.id, info.lastInsertRowid, `Your permit request ${referenceNo} was submitted.`, 'status');
  res.status(201).json({ item: safePermit(getPermit(info.lastInsertRowid)) });
});
app.get('/api/permits/:id', authenticate, (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid permit id.' });
  const p = getPermit(id);
  if (!p) return res.status(404).json({ error: 'Permit not found.' });
  if (req.user.role === 'requester' && p.requester_id !== req.user.id) return res.status(403).json({ error: 'Not authorized.' });
  res.json({ item: safePermit(p) });
});
app.post('/api/permits/:id/review', authenticate, allow('reviewer', 'admin'), (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid permit id.' });
  const p = getPermit(id);
  if (!p) return res.status(404).json({ error: 'Permit not found.' });
  // Workflow boundary: only a request in 'Submitted' status can be reviewed.
  if (p.status !== 'Submitted') return res.status(409).json({ error: 'Only submitted requests can be reviewed.' });
  const decision = String(req.body?.decision || '');
  const notes = String(req.body?.notes || '').trim();
  if (!['approve_for_officer', 'revision_required', 'reject'].includes(decision)) return res.status(400).json({ error: 'Unsupported review decision.' });
  if (decision === 'revision_required' && !notes) return res.status(400).json({ error: 'Revision notes are required.' });
  if (notes.length > 1000) return res.status(400).json({ error: 'Review notes are too long.' });
  const status = decision === 'approve_for_officer' ? 'Under Approval' : decision === 'revision_required' ? 'Revision Required' : 'Rejected';
  db.prepare(`UPDATE permits SET status=?,reviewer_id=?,review_notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`)
    .run(status, req.user.id, notes, p.id);
  audit(req.user.id, 'REVIEW_' + decision, p.id, { notes });
  queueNotification(p.requester_id, p.id, `Your permit ${p.reference_no} status is ${status}.`, 'status');
  res.json({ item: safePermit(getPermit(p.id)) });
});

app.patch('/api/permits/:id/resubmit', authenticate, allow('requester', 'admin'), (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid permit id.' });
  const p = getPermit(id);
  if (!p) return res.status(404).json({ error: 'Permit not found.' });
  if (req.user.role === 'requester' && p.requester_id !== req.user.id) return res.status(403).json({ error: 'Not authorized.' });
  if (p.status !== 'Revision Required') return res.status(409).json({ error: 'Only requests marked Revision Required can be resubmitted.' });
  const b = req.body || {};
  const purpose = String(b.purpose || '').trim();
  const location = String(b.location || '').trim();
  if (!purpose || purpose.length > 1000 || !location || location.length > 200) return res.status(400).json({ error: 'Purpose and location are required.' });
  db.prepare(`UPDATE permits SET purpose=?,location=?,status='Submitted',review_notes=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(purpose, location, p.id);
  audit(req.user.id, 'RESUBMIT', p.id, {});
  queueNotification(p.requester_id, p.id, `Your permit ${p.reference_no} was resubmitted for review.`, 'status');
  res.json({ item: safePermit(getPermit(p.id)) });
});

app.post('/api/permits/:id/issue', authenticate, allow('approver', 'admin'), (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid permit id.' });
  const p = getPermit(id);
  if (!p) return res.status(404).json({ error: 'Permit not found.' });
  if (p.status !== 'Under Approval') return res.status(409).json({ error: 'Only requests cleared by a reviewer can be issued.' });
  const todayManila = db.prepare(
    "SELECT date('now', '+8 hours') AS today"
  ).get().today;
  
  if (p.end_date < todayManila) {
    return res.status(400).json({
      error: 'Cannot issue a permit with an end date in the past.'
    });
  }
  db.prepare(`UPDATE permits SET status='Issued',approver_id=?,issued_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?`)
    .run(req.user.id, p.id);
  audit(req.user.id, 'ISSUE', p.id, { referenceNo: p.reference_no });
  queueNotification(p.requester_id, p.id, `Your permit ${p.reference_no} has been issued.`, 'status');
  res.json({ item: safePermit(getPermit(p.id)) });
});
app.patch('/api/permits/:id/use-status', authenticate, allow('inspector', 'admin'), (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid permit id.' });
  const p = getPermit(id);
  if (!p) return res.status(404).json({ error: 'Permit not found.' });
  if (p.status !== 'Issued') return res.status(409).json({ error: 'Only issued permits can have a use status.' });
  const status = String(req.body?.status || '');
  if (!['Not Yet Used', 'In Use', 'Completed', 'Suspended'].includes(status)) return res.status(400).json({ error: 'Invalid use status.' });
  db.prepare('UPDATE permits SET use_status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(status, p.id);
  audit(req.user.id, 'USE_STATUS_' + status.toUpperCase().replaceAll(' ', '_'), p.id);
  res.json({ item: safePermit(getPermit(p.id)) });
});
app.get('/api/notifications', authenticate, (req, res) => {
  const rows = db.prepare(
    'SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC'
  ).all(req.user.id);

  res.json({ items: rows });
});
// Admin-only queue for notifications requiring human review.
app.get('/api/admin/notifications/manual-review', authenticate, allow('admin'), (req, res) => {
  const rows = db.prepare(`
    SELECT
      id,
      user_id,
      permit_id,
      message,
      kind,
      status,
      attempts,
      last_attempt_at,
      last_error,
      created_at
    FROM notifications
    WHERE status = 'Manual Review'
    ORDER BY id ASC
    LIMIT 200
  `).all();

  res.json({ items: rows });
});

// Admin can manually requeue a notification after checking its failure.
app.post('/api/admin/notifications/:id/retry', authenticate, allow('admin'), (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'Invalid notification id.' });
  }

  const notification = db.prepare(
    'SELECT id, status FROM notifications WHERE id=?'
  ).get(id);

  if (!notification) {
    return res.status(404).json({ error: 'Notification not found.' });
  }

  if (notification.status !== 'Manual Review') {
    return res.status(409).json({
      error: 'Only notifications in Manual Review can be retried.'
    });
  }

  const result = db.prepare(`
    UPDATE notifications
    SET status = 'Queued',
        attempts = 0,
        next_attempt_at = datetime('now'),
        last_attempt_at = NULL,
        last_error = NULL,
        delivered_at = NULL
    WHERE id = ?
      AND status = 'Manual Review'
  `).run(id);

  if (result.changes !== 1) {
    return res.status(409).json({
      error: 'Notification status changed. Refresh the queue and try again.'
    });
  }

  db.prepare(`
    INSERT INTO audit_logs(
      actor_id,
      action,
      entity_type,
      entity_id,
      detail
    )
    VALUES(?, 'NOTIFICATION_MANUAL_RETRY', 'notification', ?, ?)
  `).run(
    req.user.id,
    id,
    JSON.stringify({ source: 'admin-manual-retry' })
  );

  const updated = db.prepare(`
    SELECT id, user_id, permit_id, message, kind, status,
           attempts, next_attempt_at, created_at
    FROM notifications
    WHERE id = ?
  `).get(id);

  res.json({ item: updated });
});
app.get('/api/audit-logs', authenticate, allow('admin', 'reviewer'), (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 300').all() });
});
// Error handler: log safe, structured details only (never headers, bodies or credentials).
app.use((err, req, res, next) => {
  console.error(JSON.stringify({
    level: 'error',
    event: 'request_error',
    method: req.method,
    path: req.path,
    statusCode: err && err.statusCode ? err.statusCode : undefined,
    type: err && err.type ? err.type : undefined
  }));
  res.status(500).json({ error: 'Unexpected server error.' });
});
module.exports = app;
