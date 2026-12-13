# Test Plan – Week 15

Record the actual environment, date, build/commit, test input, expected result, actual result, status, defect ID and retest reference.

| ID | Test | Expected result |
|---|---|---|
| API-01 | GET /health | 200 and status ok |
| AUTH-01 | Login with valid demo account | 200 and token |
| AUTH-02 | Login with wrong password | 401 |
| AUTH-03 | Protected endpoint without token | 401 |
| AUTH-04 | Requester attempts reviewer endpoint | 403 |
| PER-01 | Submit complete valid permit | 201 |
| PER-02 | Submit missing permit type | 400 |
| PER-03 | End date before start date | 400 |
| REV-01 | Reviewer clears submitted request | Under Approval |
| REV-02 | Revision decision without notes | 400 |
| ISS-01 | Approver issues cleared request | Issued |
| ISS-02 | Approver issues request not Under Approval | 409 |
| USE-01 | Inspector changes issued permit use status | 200 |
| EXP-01 | Issued permit end date is in past | Expired after automation run |
| UI-01 | Flutter login screen renders | Title and login controls visible |

Do not mark any case Passed until it has been executed and observed. Attach terminal output or screenshots with secrets and personal data hidden.

## Backend test results (recorded from `npm test` in `backend/`)

Command: `npm test` (in `C:\Digital_Permit_Request_System\backend`) — result: 33 tests, 33 pass, 0 fail.

| ID | Test | Expected result | Actual result |
|---|---|---|---|
| API-01 | GET /health | 200 and status ok | 200, status ok (pass) |
| AUTH-01 | Login with valid demo account | 200 and token | 200 and token (pass) |
| AUTH-02 | Login with wrong password | 401 | 401 (pass) |
| AUTH-03 | Protected endpoint without token | 401 | 401 (pass) |
| AUTH-04 | Requester attempts reviewer endpoint | 403 | 403 (pass) |
| PER-01 | Submit complete valid permit | 201 | 201 (pass) |
| PER-02 | Submit missing permit type | 400 | 400 (pass) |
| PER-03 | End date before start date | 400 | 400 (pass) |
| REV-01 | Reviewer clears submitted request | Under Approval | Under Approval (pass) |
| REV-02 | Revision decision without notes | 400 | 400 (pass) |
| ISS-01 | Approver issues cleared request | Issued | Issued (pass) |
| ISS-02 | Approver issues request not Under Approval | 409 | 409 (pass) |
| USE-01 | Inspector changes issued permit use status | 200 | 200 (pass) |
| EXP-01 | Issued permit end date is in past | Expired after automation run | Expired after `processExpirations()` run, with AUTO_EXPIRE audit row and expiry notification (pass) |
| UI-01 | Flutter login screen renders | Title and login controls visible | Not run (Flutter SDK not available in the authoring environment) |
| AUTH-05 | Login rate limit | 429 after 10 requests in the window | 429 on the 11th request (pass) |
| PER-04 | Malformed date input | 400 | 400 (pass) |
| PER-05 | Invalid permit id | 400 | 400 (pass) |
| REV-03 | Review of a request that is no longer Submitted | 409 | 409 (pass) |
| RES-01 | Resubmit without purpose/location | 400 | 400 (pass) |
| RES-02 | Resubmit when not awaiting revision | 409 | 409 (pass) |
| RES-03 | Resubmit after Revision Required | 200 and back to Submitted | 200 and status Submitted (pass) |
| NOTE-01 | Reminder queueing | One expiry-reminder per Issued permit ending within 3 days, deduplicated | pass (1 reminder for a permit ending in 2 days; 0 for a permit ending in 10 days; second scan queues 0) |

Command: `npm run check` (in `C:\Digital_Permit_Request_System\backend`) — result: exit code 0 (syntax checks for src/server.js, src/app.js, src/db.js, src/security.js, src/automation.js).

Flutter `flutter analyze` and `flutter test` are still pending on a machine with the Flutter SDK; no Flutter test result is recorded as passed.
