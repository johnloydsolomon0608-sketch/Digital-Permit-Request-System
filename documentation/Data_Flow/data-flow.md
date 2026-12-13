# Data Flow

1. Requester signs in; API verifies the password hash and returns a short-lived JWT.
2. Flutter sends the JWT in the Authorization header.
3. Requester submits permit type, purpose, location and validity dates.
4. API validates input and role, saves the request, records an audit event and queues a status notification.
5. Reviewer checks the request and records clearance, revision request or rejection.
6. Approving officer issues only a request cleared for approval.
7. Inspector updates use status for an issued permit.
8. Scheduled automation queues expiry reminders and changes issued permits to Expired after their end date.
9. Each workflow action is auditable.

Use fictional data during demonstration. Never place credentials or real personal records in screenshots or Git.
