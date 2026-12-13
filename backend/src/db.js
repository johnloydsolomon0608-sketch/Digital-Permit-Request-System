const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dbFile = process.env.DATABASE_FILE || './data/permits.sqlite';
const isMemory = dbFile === ':memory:';
const absolute = isMemory ? dbFile : path.resolve(__dirname, '..', dbFile);
if (!isMemory) fs.mkdirSync(path.dirname(absolute), { recursive: true });
const db = new Database(absolute);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('requester','reviewer','approver','inspector','admin')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS permits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference_no TEXT NOT NULL UNIQUE,
  requester_id INTEGER NOT NULL REFERENCES users(id),
  permit_type TEXT NOT NULL,
  purpose TEXT NOT NULL,
  location TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  requirements_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'Submitted',
  use_status TEXT NOT NULL DEFAULT 'Not Yet Used',
  reviewer_id INTEGER REFERENCES users(id),
  approver_id INTEGER REFERENCES users(id),
  review_notes TEXT,
  issued_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  permit_id INTEGER REFERENCES permits(id),
  message TEXT NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Queued',
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id INTEGER REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id INTEGER,
  detail TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`);

const seedUsers = [
  ['Local Demo Admin','admin@permit.local', process.env.DEMO_ADMIN_PASSWORD || 'ChangeMe_Admin123!','admin'],
  ['Demo Student','student@permit.local', process.env.DEMO_STUDENT_PASSWORD || 'ChangeMe_Student123!','requester'],
  ['Demo Reviewer','reviewer@permit.local', process.env.DEMO_REVIEWER_PASSWORD || 'ChangeMe_Review123!','reviewer'],
  ['Demo Approving Officer','approver@permit.local', process.env.DEMO_APPROVER_PASSWORD || 'ChangeMe_Approve123!','approver'],
  ['Demo Inspector','inspector@permit.local', process.env.DEMO_INSPECTOR_PASSWORD || 'ChangeMe_Inspect123!','inspector']
];
const insert = db.prepare('INSERT OR IGNORE INTO users(name,email,password_hash,role) VALUES(?,?,?,?)');
for (const [name,email,password,role] of seedUsers) {
  insert.run(name,email,bcrypt.hashSync(password, 10),role);
}
module.exports = db;
