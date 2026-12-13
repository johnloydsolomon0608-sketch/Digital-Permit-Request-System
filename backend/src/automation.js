
const cron = require('node-cron');
const db = require('./db');

const MAX_ATTEMPTS = 3;
const DEFAULT_RETRY_DELAYS_MINUTES = [1, 5];

// Add new fields safely without deleting existing notification records.
function ensureNotificationColumns() {
  const columns = new Set(
    db.pragma('table_info(notifications)').map(column => column.name)
  );

  if (!columns.has('last_attempt_at')) {
    db.exec('ALTER TABLE notifications ADD COLUMN last_attempt_at TEXT');
  }

  if (!columns.has('last_error')) {
    db.exec('ALTER TABLE notifications ADD COLUMN last_error TEXT');
  }

  if (!columns.has('delivered_at')) {
    db.exec('ALTER TABLE notifications ADD COLUMN delivered_at TEXT');
  }
}

ensureNotificationColumns();

function toSqlDate(value) {
  const date = value ? new Date(value) : new Date();

  if (Number.isNaN(date.getTime())) {
    throw new TypeError('Invalid date supplied to automation.');
  }

  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function writeAutomationAudit(action, notificationId, detail = {}) {
  db.prepare(`
    INSERT INTO audit_logs(actor_id, action, entity_type, entity_id, detail)
    VALUES(NULL, ?, 'notification', ?, ?)
  `).run(action, notificationId, JSON.stringify(detail));
}

function queueNotification(userId, permitId, message, kind) {
  db.prepare(`
    INSERT INTO notifications(user_id, permit_id, message, kind, next_attempt_at)
    VALUES(?, ?, ?, ?, datetime('now'))
  `).run(userId, permitId, message, kind);
}

function processExpirations() {
  const due = db.prepare(`
    SELECT *
    FROM permits
    WHERE status = 'Issued'
      AND end_date < date('now', '+8 hours')
  `).all();

  const update = db.prepare(`
    UPDATE permits
    SET status = 'Expired', updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const audit = db.prepare(`
    INSERT INTO audit_logs(actor_id, action, entity_type, entity_id, detail)
    VALUES(NULL, 'AUTO_EXPIRE', 'permit', ?, '{"source":"scheduled-expiration"}')
  `);

  const notify = db.prepare(`
    INSERT INTO notifications(user_id, permit_id, message, kind, next_attempt_at)
    VALUES(?, ?, ?, 'expiry', datetime('now'))
  `);

  const transaction = db.transaction(rows => {
    for (const permit of rows) {
      update.run(permit.id);
      audit.run(permit.id);
      notify.run(
        permit.requester_id,
        permit.id,
        `Permit ${permit.reference_no} has expired.`
      );
    }
  });

  transaction(due);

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
        julianday(p.end_date) - julianday(date('now', '+8 hours'))
        AS INTEGER
      ) AS days_remaining
    FROM permits p
    WHERE p.status = 'Issued'
      AND p.end_date > date('now', '+8 hours')
      AND p.end_date <= date('now', '+8 hours', '+3 days')
      AND NOT EXISTS (
        SELECT 1
        FROM notifications n
        WHERE n.permit_id = p.id
          AND n.kind = 'expiry-reminder'
      )
  `).all();

  const add = db.prepare(`
    INSERT INTO notifications(user_id, permit_id, message, kind, next_attempt_at)
    VALUES(?, ?, ?, 'expiry-reminder', datetime('now'))
  `);

  const transaction = db.transaction(() => {
    for (const permit of upcoming) {
      const days = permit.days_remaining;
      const dayLabel = days === 1 ? 'day' : 'days';

      add.run(
        permit.requester_id,
        permit.id,
        `Permit ${permit.reference_no} expires in ${days} ${dayLabel}.`
      );
    }
  });

  transaction();

  return upcoming.length;
}

/*
 * Delivery adapter contract:
 * - Resolve normally to indicate successful delivery.
 * - Return { delivered: false } or { delivered: false, permanent: true }
 *   to indicate failure.
 * - Throw an error with error.permanent = true for a permanent failure.
 *
 * No external delivery provider is configured by default.
 * Without an adapter, notifications remain queued.
 */
async function processNotificationQueue(deliveryAdapter, options = {}) {
  if (typeof deliveryAdapter !== 'function') {
    console.log(JSON.stringify({
      level: 'info',
      event: 'notification_delivery_skipped',
      reason: 'No delivery adapter is configured.'
    }));

    return {
      skipped: true,
      processed: 0,
      delivered: 0,
      retryScheduled: 0,
      manualReview: 0
    };
  }

  const now = toSqlDate(options.now);
  const maxAttempts = options.maxAttempts ?? MAX_ATTEMPTS;
  const retryDelays = options.retryDelaysMinutes ??
    DEFAULT_RETRY_DELAYS_MINUTES;
  const batchSize = options.batchSize ?? 50;

  const counts = {
    skipped: false,
    processed: 0,
    delivered: 0,
    retryScheduled: 0,
    manualReview: 0
  };

  // Recover records left in Processing after an interrupted server run.
  const stale = db.prepare(`
    SELECT id, attempts
    FROM notifications
    WHERE status = 'Processing'
      AND last_attempt_at <= datetime(?, '-10 minutes')
  `).all(now);

  const recover = db.transaction(rows => {
    for (const notification of rows) {
      const exhausted = notification.attempts >= maxAttempts;
      const status = exhausted ? 'Manual Review' : 'Retry Scheduled';

      db.prepare(`
        UPDATE notifications
        SET status = ?,
            next_attempt_at = ?,
            last_error = COALESCE(last_error, 'Previous processing attempt was interrupted.')
        WHERE id = ?
      `).run(status, exhausted ? null : now, notification.id);

      writeAutomationAudit('NOTIFICATION_RECOVERED', notification.id, {
        resultingStatus: status,
        reason: 'stale-processing-record'
      });
    }
  });

  recover(stale);

  const pending = db.prepare(`
    SELECT *
    FROM notifications
    WHERE status IN ('Queued', 'Retry Scheduled')
      AND (
        next_attempt_at IS NULL
        OR datetime(next_attempt_at) <= datetime(?)
      )
    ORDER BY id ASC
    LIMIT ?
  `).all(now, batchSize);

  const claim = db.prepare(`
    UPDATE notifications
    SET status = 'Processing',
        attempts = attempts + 1,
        last_attempt_at = ?,
        next_attempt_at = NULL
    WHERE id = ?
      AND status IN ('Queued', 'Retry Scheduled')
  `);

  const markDelivered = db.prepare(`
    UPDATE notifications
    SET status = 'Delivered',
        delivered_at = ?,
        next_attempt_at = NULL,
        last_error = NULL
    WHERE id = ?
  `);

  const markFailed = db.prepare(`
    UPDATE notifications
    SET status = ?,
        next_attempt_at = ?,
        last_error = ?
    WHERE id = ?
  `);

  for (const notification of pending) {
    const claimed = claim.run(now, notification.id);

    // Another worker may already have claimed this record.
    if (claimed.changes !== 1) continue;

    const attempt = Number(notification.attempts || 0) + 1;
    counts.processed += 1;

    try {
      const result = await deliveryAdapter({
        id: notification.id,
        userId: notification.user_id,
        permitId: notification.permit_id,
        message: notification.message,
        kind: notification.kind,
        attempt
      });

      if (result === false || result?.delivered === false) {
        const error = new Error('Delivery adapter reported unsuccessful delivery.');
        error.permanent = result?.permanent === true;
        throw error;
      }

      markDelivered.run(now, notification.id);

      writeAutomationAudit('NOTIFICATION_DELIVERED', notification.id, {
        attempt
      });

      console.log(JSON.stringify({
        level: 'info',
        event: 'notification_delivered',
        notificationId: notification.id,
        attempt
      }));

      counts.delivered += 1;
    } catch (error) {
      const permanent =
        error?.permanent === true || error?.retryable === false;

      const needsManualReview = permanent || attempt >= maxAttempts;

      const status = needsManualReview
        ? 'Manual Review'
        : 'Retry Scheduled';

      const delayMinutes = retryDelays[
        Math.min(attempt - 1, retryDelays.length - 1)
      ] ?? 5;

      const nextAttempt = needsManualReview
        ? null
        : toSqlDate(new Date(
            new Date(`${now.replace(' ', 'T')}Z`).getTime() +
            delayMinutes * 60 * 1000
          ));

      const safeError = String(
        error?.message || 'Notification delivery failed.'
      ).slice(0, 500);

      markFailed.run(status, nextAttempt, safeError, notification.id);

      writeAutomationAudit(
        needsManualReview
          ? 'NOTIFICATION_MANUAL_REVIEW'
          : 'NOTIFICATION_RETRY_SCHEDULED',
        notification.id,
        {
          attempt,
          permanent,
          resultingStatus: status
        }
      );

      console.error(JSON.stringify({
        level: 'error',
        event: 'notification_delivery_failure',
        notificationId: notification.id,
        attempt,
        resultingStatus: status,
        permanent
      }));

      if (needsManualReview) {
        counts.manualReview += 1;
      } else {
        counts.retryScheduled += 1;
      }
    }
  }

  return counts;
}

function startAutomation(deliveryAdapter = null) {
  cron.schedule('*/15 * * * *', async () => {
    try {
      const expired = processExpirations();
      const reminders = processReminderQueue();

      const delivery = await processNotificationQueue(deliveryAdapter);

      console.log(JSON.stringify({
        level: 'info',
        event: 'automation_cycle_completed',
        expired,
        reminders,
        notificationDelivery: delivery
      }));
    } catch (error) {
      console.error(JSON.stringify({
        level: 'error',
        event: 'automation_failure',
        message: String(error?.message || 'Unknown automation error.')
      }));
    }
  });
}

module.exports = {
  queueNotification,
  processExpirations,
  processReminderQueue,
  processNotificationQueue,
  startAutomation
};
