# UNIVERSITY OF LA SALETTE, INC.
## COLLEGE OF INFORMATION TECHNOLOGY

# WEEK 13 WEEKLY DEVELOPMENT AND EVIDENCE REPORT

**Project Title:** Digital Permit Request System  
**Student:** John Loyd A. Solomon  
**Course:** PFEBSIT 002 – Integrative Programming and Technologies 2  
**Assessment:** SA7 – Automation Foundation  
**Evidence Date:** December 14, 2026

## 1. Weekly Objective

This report records the Week 13 implementation and verification of bounded permit approval workflow, expiry automation, and notification failure recovery. Evidence is drawn from the backend test run, database inspection, Flutter Web browser workflow, Swagger UI, and saved terminal logs/screenshots.

## 2. Required Work Checklist

- [x] Confirm the bounded permit workflow and intended roles.
- [x] Implement approval routing and the request-to-reviewer decision.
- [x] Implement three-day expiry reminder queueing and scheduled status expiration.
- [x] Document trigger conditions, bounded retry/recovery, and manual handling for permanent notification failure.
- [x] Capture Flutter Web workflow and API contract evidence.
- [x] Run controlled transient failure/recovery and permanent-failure/manual-review tests using an injected test adapter.
- [x] Record structured logs and a maintainability note.

## 3. Development and Test Record

**Date performed:** December 14, 2026 (exact time not recorded in this report).  
**Environment:** Windows 11; Node.js v24.19.0; npm 11.17.0; Flutter Web; Microsoft Edge; local SQLite database.  
**Git commit hash:** Pending final commit and push verification.  
**Commands executed:** `npm run check`, `npm test`, `flutter analyze`, `flutter test`, `flutter build web`, local database schema inspection, API health check, and CORS `OPTIONS` preflight verification.

| Verification | Actual result |
|---|---|
| Backend syntax check (`npm run check`) | Passed; configured JavaScript syntax checks completed without errors. |
| Backend automated tests (`npm test`) | 43 tests passed, 0 failed, 0 skipped. |
| Flutter analysis (`flutter analyze`) | Completed with 5 informational findings; no higher-severity issue was shown in the recorded output. Findings concern the Material import deprecation notice, three rethrow suggestions, and one unnecessary `const`. |
| Flutter tests (`flutter test`) | All 2 existing tests passed. |
| Flutter Web build (`flutter build web`) | Successful; terminal reported `Built build\\web`. The Wasm dry-run message was advisory. |
| CORS preflight | `OPTIONS` returned 204; allowed origin was `http://localhost:5000`; allowed methods were `GET,POST,PATCH,OPTIONS`. |
| Database migration | Verified that existing notification columns remained and `last_attempt_at`, `last_error`, and `delivered_at` were present. |
| API health | `GET /health` returned `status: ok` for `digital-permit-api`. |

## 4. Workflow and Automation Results

### Permit workflow

The controlled browser workflow was observed in Flutter Web:

1. Student submitted test permit `DPR-2026-4896208` with status `Submitted`.
2. Reviewer selected **Clear for approval**; status changed to `Under Approval`.
3. Approver selected **Issue permit**; status changed to `Issued`.
4. Inspector opened the use-status control. The permit remained `Not Yet Used`; no use-status change was made because the validity period began December 15, 2026.

The observed role-based workflow therefore covered requester submission, reviewer decision, approver issuance, and inspector status control.

### Expiry automation

The backend scheduled automation runs every 15 minutes. It checks overdue issued permits for automatic expiration and queues a reminder for issued permits approaching their end date within the next three days. Reminder duplication is prevented by checking for an existing reminder record. Backend tests verified overdue status expiration and reminder queueing/deduplication.

### Notification retry and recovery

The notification processor uses an injectable delivery adapter. The verified behavior is:

- When no delivery adapter is configured, delivery processing is skipped and queued notifications remain queued.
- A successful adapter result sets the notification status to `Delivered` and records `delivered_at`.
- Transient failures are retried using configured delays of one minute and five minutes.
- The processor permits a maximum of three attempts.
- Permanent failures, and failures that reach the third attempt, move to `Manual Review`.
- An admin can view the Manual Review queue and manually requeue an eligible notification. Manual retry resets the attempt count and records an audit event.

The controlled test log records a transient failure followed by success, a permanent failure routed to Manual Review, and a transient failure escalated after three attempts. These were tests using a controlled adapter, not external message delivery.

### CORS and API contract

The login rate limiter was adjusted to skip `OPTIONS` preflight requests while continuing to limit actual login attempts. The preflight check returned HTTP 204 with the expected allowed origin and methods. Swagger UI was refreshed and showed the admin-only Manual Review and manual retry endpoints in addition to the permit workflow endpoints.

## 5. Evidence Index

All filenames below refer to files in `Weekly_Evidence/Week_13/`.

| Evidence ID | Files | What it demonstrates |
|---|---|---|
| W13-E01 | `Test_Results/backend-check.txt`; `Test_Results/backend-tests.txt`; `Screenshots/01_Backend_Test_Summary.png` | Backend syntax check and latest 43-test regression result. |
| W13-E02 | `Test_Results/flutter-analyze.txt`; `Test_Results/flutter-tests.txt`; `Test_Results/flutter-build-web.txt` | Flutter analyzer findings, 2 passing Flutter tests, and successful Web build. |
| W13-E03 | `Test_Results/cors-preflight.txt` | CORS preflight response: 204 and expected origin/method headers. |
| W13-E04 | `Screenshots/02_Database_Migration_Columns.png` | Existing notification schema plus the three added columns. |
| W13-E05 | `Logs/notification-recovery-log.txt`; `Screenshots/03_Notification_Recovery_Logs.png` | No-provider handling, transient retry and recovery, permanent failure, three-attempt escalation, and admin route responses. |
| W13-E06 | `Screenshots/04_Flutter_Web_Login.png`; `05_Flutter_Web_Student_Dashboard.png`; `07_Flutter_Web_Submitted_Test_Request.png` | Student login, dashboard, and submitted test request. |
| W13-E07 | `Screenshots/06_Flutter_Web_Reviewer_Dashboard.png`; `08_Reviewer_Approval_Actions.png`; `09_Reviewer_Clear_for_Approval.png` | Reviewer dashboard, available decisions, and transition to Under Approval. |
| W13-E08 | `Screenshots/10_Approver_Issue_Permit_Action.png`; `11_Approver_Permit_Issued.png` | Approver issuance action and Issued status. |
| W13-E09 | `Screenshots/12_Inspector_Use_Status_Control.png` | Inspector use-status control; permit retained Not Yet Used. |
| W13-E10 | `Screenshots/13_Swagger_API_Contract.png`; `14_Swagger_Admin_Notification_Endpoints.png` | Existing workflow API contract and newly documented admin notification endpoints. |

## 6. Issues, Limitations, and Next Action

**Issue and corrective action:** The Reviewer browser login initially failed because `OPTIONS` preflight requests were counted by the login rate limiter and returned 429. The limiter was updated to skip `OPTIONS`; a subsequent preflight test returned 204, and the backend regression suite passed again with 43 tests and no failures.

**Limitations:** No external email or SMS provider is configured. Notification delivery outcomes were exercised with controlled test adapters. The Flutter interface shows permit workflow roles and inspector use-status control; the admin Manual Review functions are documented and tested as backend API endpoints, not as a dedicated Flutter admin notification screen. `flutter analyze` recorded five informational findings that remain for later cleanup.

**Next actions:** Verify the current Git commit and push the updated Week 13 evidence package. Continue the remaining Week 14–18 verification and documentation. Do not claim external email/SMS delivery or a dedicated Flutter Manual Review screen until implemented and tested.

## 7. Student Confirmation

I confirm that the entries and attached evidence reflect work actually performed by me.

**Student signature:** ______________________________    **Date:** ______________

**Instructor remarks / verification:** ______________________________________________
