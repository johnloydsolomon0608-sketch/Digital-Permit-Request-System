# Automation Policy – SA7

## 1. Schedule and Trigger
- The automation scan runs every 15 minutes using cron `*/15 * * * *`.
- Date-based automation uses Philippine time (UTC+8).

## 2. Permit Expiration
- An Issued permit with `end_date < date('now','+8 hours')` transitions to Expired.
- The expiration update, audit record and expiry notification are written in a database transaction.

## 3. Expiry Reminders
- An Issued permit with an end date within the next three days receives an expiry reminder.
- Only one expiry-reminder notification is queued per permit.
- A second scan does not create a duplicate reminder.

## 4. Notification Retry and Recovery
- Notifications remain Queued when no delivery adapter is configured.
- Successful delivery changes the status to Delivered.
- Transient delivery failures are scheduled for retry.
- Retry delays are one minute and five minutes.
- Maximum automatic delivery attempts: three.
- Permanent failures are moved to Manual Review immediately.
- Notifications reaching the maximum attempt count are also moved to Manual Review.
- Interrupted Processing records are checked and recovered after ten minutes.

## 5. Administrative Manual Handling
- GET `/api/admin/notifications/manual-review` displays notifications requiring manual review.
- POST `/api/admin/notifications/:id/retry` allows an administrator to requeue an eligible notification.
- Manual retry resets the attempt counter and records an audit event.
- Only administrators may access these endpoints.

## 6. Logging and Maintainability
- HTTP requests and notification delivery outcomes use structured JSON logs.
- Request bodies, passwords, authorization headers and cookies are not logged.
- Scheduling and notification logic are isolated in `src/automation.js`.

## 7. Delivery Limitation
- No external email or SMS provider is currently configured.
- Retry and delivery behavior was verified using controlled test adapters.
- The current server starts automation without a delivery adapter, so actual external message delivery is not claimed.
