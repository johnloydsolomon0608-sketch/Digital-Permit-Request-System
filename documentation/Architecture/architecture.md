# Architecture and Decision Record

## Proposed architecture
Flutter Web client → HTTPS REST API (Express) → SQLite relational database.

The API owns validation, authentication, role authorization, workflow transitions, audit logging, notification queueing, and expiration automation. The browser client is not trusted to enforce permissions.

## Technology decision
For a local academic prototype, Node.js/Express and SQLite reduce setup overhead while keeping a relational data model and a separately testable REST API. SQLite is not a recommendation for a multi-instance production deployment. A managed PostgreSQL/MySQL service should be evaluated before any real deployment.

## Main components
- Flutter Web: login, dashboard, permit submission, review and use-status views.
- REST API: login, permit lifecycle, notifications, audit logs.
- Database: users, permits, notifications, audit_logs.
- Scheduled automation: expiry scan and three-day expiry reminders.
- Repository: source, tests, documentation, weekly evidence.

## Residual limitations
Email/SMS delivery provider is not configured; notification records are queued in the database. Production HTTPS termination, backups, monitoring service, privacy review and institutional integration are outside this local starter package.
