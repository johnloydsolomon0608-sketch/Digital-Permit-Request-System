# Security Plan – Week 14

Implemented in the API: bcrypt password hashing, JWT authentication, role checks on protected routes, login rate limiting (10 requests per 15 minutes per IP), request-size limit (100 kb JSON body), input validation (required fields, length limits, ISO date format, end date not before start date, email format check on login, integer id check on permit routes), no-store response header, CORS allow-list, protected `.env` configuration, audit events, helmet security headers, structured JSON logging that never logs request headers, cookies or bodies, and optional HTTPS listener via `HTTPS_CERT`/`HTTPS_KEY` env vars.

Workflow boundary enforcement (review only from `Submitted`, issue only from `Under Approval`, use-status only on `Issued`, resubmit only from `Revision Required`) is enforced on the backend; UI role hiding is not security.

Demonstrate:
- Missing token → 401.
- Invalid/expired token → 401.
- Requester attempting reviewer action → 403.
- Invalid dates or missing required fields → 400.
- Reviewer trying to issue a permit → 403.
- Expired permit → status becomes Expired through scheduled automation.

Residual risks: local HTTP is used for localhost development; configure HTTPS at a trusted reverse proxy before deployment. Demo accounts are known defaults and must be changed (overridable via `DEMO_*_PASSWORD` env vars). Notification queue is not an external delivery guarantee. No delivery provider retry loop is implemented by design (bounded manual review only).
