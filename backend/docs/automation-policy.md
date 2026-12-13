# Automation Policy – SA7

- Trigger: scheduled scan every 15 minutes.
- Expiration decision: an Issued permit whose end_date is earlier than the current date is transitioned to Expired.
- Reminder decision: an Issued permit ending in three days receives one queued expiry reminder.
- Recovery: database transaction ensures status, audit record and queued notice are written together for the expiry batch.
- Permanent delivery failure: external email/SMS delivery is not implemented; queued notifications remain visible for manual review.
- Retry boundary: no unbounded delivery retry is attempted because there is no delivery provider in this prototype.
- Maintainability: schedule logic is isolated in `src/automation.js`; keep schedule interval and notification policy documented and tested.
