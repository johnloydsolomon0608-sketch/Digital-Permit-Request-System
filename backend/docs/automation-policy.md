# Automation Policy – SA7

- Trigger: scheduled scan every 15 minutes.
- Expiration decision: an Issued permit whose end_date is earlier than the current date is transitioned to Expired.
- Reminder decision: an Issued permit with a future end date within the next three days (end_date > today and end_date <= today + 3 days) receives one queued expiry reminder. Each such permit is queued at most once (kind `expiry-reminder`).
- Recovery: database transaction ensures status, audit record and queued notice are written together for the expiry batch.
- Permanent delivery failure: external email/SMS delivery is not implemented; queued notifications remain visible for manual review.
- Retry boundary: no unbounded delivery retry is attempted because there is no delivery provider in this prototype.
- Structured logging: the API emits one JSON log line per request (method, path, status, response time) and one JSON log line per unhandled server error; request headers, cookies and bodies are never logged.
- Maintainability: schedule logic is isolated in `src/automation.js`; keep schedule interval and notification policy documented and tested.
