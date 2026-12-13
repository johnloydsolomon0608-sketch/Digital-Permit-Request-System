# Backend API
Requirements: Node.js 22 or newer (better-sqlite3 v13 prebuilt binaries require Node 22+).

Run `npm install`, copy `.env.example` to `.env`, set a private `JWT_SECRET`, then run `npm run dev`. The SQLite file is created under `backend/data/` at first startup. Demo users are seeded by `src/db.js`.

Optional overrides for the seeded demo account passwords: `DEMO_ADMIN_PASSWORD`, `DEMO_STUDENT_PASSWORD`, `DEMO_REVIEWER_PASSWORD`, `DEMO_APPROVER_PASSWORD`, `DEMO_INSPECTOR_PASSWORD`.

For an HTTPS deployment, set `HTTPS_CERT` and `HTTPS_KEY` to certificate/key file paths; the API then starts an HTTPS (TLS) listener instead of HTTP. Localhost HTTP is for development only.

Tests: `npm test` (node --test) and `npm run check` (syntax checks for all backend source files). The test suite covers authentication, RBAC, input validation, workflow boundaries, resubmission, use status, notifications scoping, audit log access, scheduled expiration and reminder queueing.
