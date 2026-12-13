# Security Plan – Week 14

Implemented in the starter API: bcrypt password hashing, JWT authentication, role checks on protected routes, login rate limiting, request-size limit, input validation, no-store response header, CORS allow-list, protected `.env` configuration, and audit events.

Demonstrate:
- Missing token → 401.
- Invalid/expired token → 401.
- Requester attempting reviewer action → 403.
- Invalid dates or missing required fields → 400.
- Reviewer trying to issue a permit → 403.
- Expired permit → status becomes Expired through scheduled automation.

Residual risks: local HTTP is used for localhost development; configure HTTPS at a trusted reverse proxy before deployment. Demo accounts are known defaults and must be changed. Notification queue is not an external delivery guarantee.
