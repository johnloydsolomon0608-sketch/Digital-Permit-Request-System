# Week 14 – SA8 and IA5 – Secure Integration

**Student:** John Loyd A. Solomon  
**Project:** Digital Permit Request System  
**Course:** PFEBSIT 002 – Integrative Programming and Technologies 2  
**Evidence date:** December 14, 2026

This folder contains the Week 14 security implementation checks and evidence actually collected. Do not treat the HTTPS deployment item as completed: it is recorded as not run because no deployment environment or TLS certificate/private key is configured.

## 1. Verification summary

| Verification | Observed result |
|---|---|
| Backend regression suite | 46 passed, 0 failed |
| Backend syntax check (`npm run check`) | Passed |
| Missing token | HTTP 401 – Passed |
| Invalid token | HTTP 401 – Passed |
| Expired token | HTTP 401 – Passed |
| Unauthorized approver role attempting requester-only action | HTTP 403 – Passed |
| Environment configuration | `backend/.env` exists locally, is ignored by Git, and is not tracked; `backend/.env.example` exists |
| HTTPS deployment | Not run – no deployment environment or TLS certificate/private key configured |

## 2. Implementation reviewed and updated

- JWT verification checks the configured secret, issuer, audience, and token expiration.
- Protected API routes use authentication middleware and role restrictions.
- Server-side validation checks required permit fields, date format, and date order. Strict calendar-date validation was added so impossible dates such as `2026-02-31` are rejected.
- Permit issuance date comparison uses the Philippines UTC+8 date.
- Request and error logs use the route path rather than the full original URL. Logs do not include request headers or request bodies. A regression test checks that a query marker and authorization marker are absent from captured logs.
- Login rate limiting and Helmet security headers are present in the backend.

## 3. Test and audit files

| File | Contents |
|---|---|
| `Test_Results/backend-security-tests.txt` | Backend regression test output: 46 passed, 0 failed |
| `Test_Results/backend-syntax-check.txt` | `npm run check` output |
| `Test_Results/environment-protection-audit.txt` | Local `.env` existence, Git tracking, ignore status, and example-file audit |
| `Test_Results/https-deployment-audit.txt` | HTTPS configuration status and deployment limitation |
| `Test_Results/live-api-security-checks.txt` | Actual live API expected/actual status codes for four security checks |

## 4. Screenshot evidence index

Place the five genuine screenshots in `Screenshots/` using these exact filenames:

| Evidence ID | Filename | Demonstration |
|---|---|---|
| W14-E01 | `W14-E01_Live_API_Security_Tests.png` | Four live API security responses: 401, 401, 401, and 403 |
| W14-E02 | `W14-E02_Backend_Security_Test_Summary.png` | Backend test summary showing 46 passed and 0 failed |
| W14-E03 | `W14-E03_Environment_Protection_Audit.png` | `.env` is local, ignored, and not tracked by Git |
| W14-E04 | `W14-E04_HTTPS_Deployment_Audit.png` | No TLS certificate or deployment environment configured; HTTPS test not run |
| W14-E05 | `W14-E05_Live_API_Test_Record.png` | Saved live security test record without credentials or token values |

## 5. Limitations and residual risks

- The current verification is for the local development environment, not a public production deployment.
- HTTPS deployment was not tested. Configure TLS and verify HTTPS before making the system publicly accessible.
- The local `.env` file is ignored by Git, but production deployments should use an appropriate secrets manager or protected environment configuration.
- No independent penetration test, third-party security review, or production acceptance is claimed.

## 6. Execution record

- Date: December 14, 2026
- Environment: Windows 11; Node.js v24.19.0; Node.js / Express backend; local API at `http://localhost:3000`
- Commands: `npm test`, `npm run check`, PowerShell live API security checks, environment audit, HTTPS configuration audit
- Git commit: To be recorded after the Week 14 commit is created

## 7. Final checklist

- [x] Verify authentication and role-based authorization on backend endpoints.
- [x] Use protected environment configuration and a non-committed `.env` file.
- [x] Validate request fields and date boundaries on the server.
- [x] Demonstrate missing, invalid, and expired token behavior.
- [x] Demonstrate unauthorized role behavior.
- [x] Review safe logging and data minimization; document residual risks.
- [ ] HTTPS deployment test – Not run / not applicable to the current localhost-only setup. Must be completed before production or public deployment.

Do not mark instructor verification, production deployment, or HTTPS deployment testing complete unless those activities are actually performed.
