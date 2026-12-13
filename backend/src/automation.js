const cron = require('node-cron');
const db = require('./db');

function queueNotification(userId, permitId, message, kind) {
  db.prepare(`INSERT INTO notifications(user_id,permit_id,message,kind,next_attempt_at)
              VALUES(?,?,?,?,datetime('now'))`).run(userId, permitId, message, kind);
}
function processExpirations() {
  const due = db.prepare(`SELECT * FROM permits WHERE status='Issued' AND end_date < date('now','+8 hours')`).all();
  const update = db.prepare(`UPDATE permits SET status='Expired', updated_at=CURRENT_TIMESTAMP WHERE id=?`);
  const audit = db.prepare(`INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,detail)
                            VALUES(NULL,'AUTO_EXPIRE','permit',?,'{"source":"scheduled-expiration"}')`);
  const notify = db.prepare(`INSERT INTO notifications(user_id,permit_id,message,kind,next_attempt_at)
                             VALUES(?,?,?,'expiry',datetime('now'))`);
  const tx = db.transaction(rows => {
    for (const p of rows) {
      update.run(p.id);
      audit.run(p.id);
      notify.run(p.requester_id, p.id, `Permit ${p.reference_no} has expired.`);
    }
  });
  tx(due);
  return due.length;
}
function processReminderQueue() {
  const upcoming = db.prepare(`
    SELECT
      p.id,
      p.requester_id,
      p.reference_no,
      p.end_date,
      CAST(
        julianday(p.end_date) - julianday(date('now','+8 hours'))
        AS INTEGER
      ) AS days_remaining
    FROM permits p
    WHERE p.status='Issued'
      AND p.end_date > date('now','+8 hours')
      AND p.end_date <= date('now','+8 hours','+3 days')
      AND NOT EXISTS (
        SELECT 1
        FROM notifications n
        WHERE n.permit_id=p.id
          AND n.kind='expiry-reminder'
      )
  `).all();

  const add = db.prepare(`
    INSERT INTO notifications(
      user_id,
      permit_id,
      message,
      kind,
      next_attempt_at
    )
    VALUES(?,?,?,'expiry-reminder',datetime('now'))
  `);

  const tx = db.transaction(() => {
    for (const p of upcoming) {
      const days = p.days_remaining;
      const dayLabel = days === 1 ? 'day' : 'days';

      add.run(
        p.requester_id,
        p.id,
        `Permit ${p.reference_no} expires in ${days} ${dayLabel}.`
      );
    }
  });

  tx();
  return upcoming.length;
}
function startAutomation() {
  cron.schedule('*/15 * * * *', () => {
    try { processExpirations(); processReminderQueue(); }
    catch (err) { console.error(JSON.stringify({ level: 'error', event: 'automation_failure', message: err.message })); }
  });
}
module.exports = { queueNotification, processExpirations, processReminderQueue, startAutomation };
