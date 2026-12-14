# Week 17 – SA9 and AS3 – UAT and Documentation

**Student:** John Loyd A. Solomon  
**Project:** Digital Permit Request System  
**Course:** PFEBSIT 002 – Integrative Programming and Technologies 2  
**Reporting period in evidence report:** December 13–14, 2026 (Asia/Manila)

## Evidence status

This folder contains the Week 17 report and 23 genuine screenshot files. The screenshots are stored directly in this folder (not in a separate `screenshots/` subfolder), matching the committed repository structure.

- [x] Developer-controlled notification access-control correction and regression evidence recorded.
- [x] Expiry-reminder date calculation regression and syntax-check evidence recorded.
- [x] OpenAPI / Swagger endpoint documentation screenshots included.
- [x] Repository history and Week 17 evidence package commit identified.
- [x] Architecture alternatives and current design rationale documented in the report (design-level assessment only; no alternative was benchmarked).
- [x] Known limitations, residual risks and a proposed maintenance plan documented.
- [x] Conditional recommendation and 23-file evidence index included in the report.
- [ ] Conduct formal UAT with instructor permission and authorized representative users.
- [ ] Record actual UAT observations, findings, dispositions, participant feedback and sign-off.
- [ ] Demonstrate and capture a fresh live expiry-reminder notification generated after the Manila-date fix.
- [ ] Review the four moderate-severity npm dependency audit findings before deployment.

Do not mark pending work as completed until it has been performed and evidenced.

## Execution record from supplied evidence

- **Date/time:** December 13–14, 2026; multiple local development test sessions.
- **Feature correction commit:** `d53ae54` – `Fix Manila timezone expiry reminders`.
- **Week 17 evidence package commit:** `470af44` – `Add complete Week 17 evidence package`.
- **Current repository HEAD last verified after Week 16:** `0406116` – `feat(week-16): complete performance and reliability evidence`.
- **Environment:** Windows 11; Node.js v24.19.0; npm 11.17.0; Flutter Web; Express.js; SQLite / better-sqlite3.
- **Backend regression:** original feature-specific capture: 34 passed; later complete local rerun: 46 passed, 0 failed, 0 cancelled and 0 skipped (exit code 0). The later run used the test suite's in-memory SQLite database.
- **Notification isolation live check:** reviewer account returned 0 notifications; student/requester account returned 6 records, all with `user_id = 2`.
- **Expiry reminder regression:** exact 1-, 2- and 3-day messages were tested; a 10-day permit was excluded; a repeat scan did not create duplicate reminders.
- **Syntax check:** `npm run check` completed successfully with exit code 0. The saved output is `Test_Results/backend-syntax-check.txt`.
- **Repository push evidence:** screenshot records the `d53ae54` feature commit synchronized with `origin/main` and a clean working tree at that point. The evidence package was later committed as `470af44`.

## Findings and limitations

1. **Notification access control:** the initial live check showed reviewer access to requester-owned notification records. The API query was corrected to filter by the authenticated user ID for each authenticated role. Automated isolation tests passed; the live reviewer/requester checks are included as screenshots. Formal stakeholder confirmation remains pending.
2. **Expiry reminder calculation:** the hard-coded three-day wording was replaced by a dynamic remaining-days calculation based on the Manila calendar date. Automated date-boundary and duplicate-prevention regression evidence is included. A fresh live queued reminder after the fix has not yet been captured; older queued reminders are not automatically rewritten.
3. **Deployment and dependencies:** external email/SMS delivery and production deployment have not been verified. The supplied report records four moderate-severity npm dependency vulnerabilities requiring review. No force audit fix was applied.
4. **UAT:** developer-controlled tests are not a substitute for formal representative-user UAT, instructor approval, participant feedback or sign-off.

## Latest automated verification artifacts

The complete backend regression suite was rerun locally on December 14, 2026. The recorded result was 46 tests passed, 0 failed, 0 cancelled and 0 skipped; both the test command and syntax check returned exit code 0. The suite configured `DATABASE_FILE=:memory:`, so this verification did not modify the project's live SQLite permit database. It is automated regression evidence, not a fresh live scheduler run or external notification-delivery confirmation.

Files saved under `Test_Results/`:

- `backend-regression-test.txt` — TAP-formatted backend regression output.
- `backend-syntax-check.txt` — output of `npm run check`.
- `backend-verification-summary.txt` — date and exit-code summary.

## Screenshot inventory

All 22 PNG files are stored in this folder:

- `Week_17_Backend_Regression_After_Notification_Fix.png` — Backend regression output after the notification correction; screenshot shows 34 tests and zero failures.
- `Week_17_Expiry_Reminder_Date_Regression_Test.png` — Date-boundary regression output for expiry reminder behavior, including the tested reminder windows.
- `Week_17_Expiry_Reminder_Syntax_Check.png` — Backend syntax-check command output after the expiry reminder change.
- `Week_17_GitHub_Final_Push_d53ae54.png` — Historical push evidence for feature commit d53ae54; it records main synchronized with origin/main at that point.
- `Week_17_Notification_Access_Control_Fix_Part1.png` — Live reviewer-account notification check; the screenshot shows zero notifications returned.
- `Week_17_Notification_Access_Control_Fix_Part2.png` — Live requester/student notification check; the screenshot shows six returned records with user_id = 2.
- `Week_17_Notification_Security_Regression_Tests.png` — Automated notification security regression test output and related check command evidence.
- `Week_17_OpenAPI_Audit_Logs_Endpoint.png` — Swagger/OpenAPI view for the audit-log endpoint.
- `Week_17_OpenAPI_Endpoint_List.png` — Swagger/OpenAPI endpoint list overview.
- `Week_17_OpenAPI_Issue_Permit_Endpoint.png` — Swagger/OpenAPI view for the issue-permit endpoint.
- `Week_17_OpenAPI_Notifications_Endpoint.png` — Swagger/OpenAPI view for the notifications endpoint.
- `Week_17_OpenAPI_Resubmission_Endpoint.png` — Swagger/OpenAPI view for the resubmission endpoint.
- `Week_17_OpenAPI_Reviewer_Endpoint.png` — Swagger/OpenAPI view for the reviewer endpoint.
- `Week_17_OpenAPI_Submit_Permit_Details.png` — Swagger/OpenAPI view for submitting permit details.
- `Week_17_OpenAPI_Swagger_Overview.png` — Swagger UI overview for the Digital Permit Request API.
- `Week_17_OpenAPI_Use_Status_Documentation.png` — Swagger/OpenAPI documentation view for permit-use status operations.
- `Week_17_Reviewer_Notification_Scope_Finding.png` — Database/query evidence used to inspect reviewer notification scope.
- `Week_17_Reviewer_Notification_Test_Part1.png` — Reviewer-notification test/code evidence, part 1; source-level test excerpt.
- `Week_17_Reviewer_Notification_Test_Part2.png` — Reviewer-notification test/code evidence, part 2; source-level test excerpt.
- `Week_17_Reviewer_Notification_Test_Part3.png` — Reviewer-notification test/code evidence, part 3; continuation of the test excerpt.
- `Week_17_Student_Notification_List_Part1.png` — Student/requester notification-list data evidence, part 1.
- `Week_17_Student_Notification_List_Part2.png` — Student/requester notification-list data evidence, part 2.
- `Week_17_Backend_Regression_Test_Summary.png` — Captured summary showing 46 backend tests passed, 0 failed, and successful syntax-check exit code.

## Formal UAT record – complete only after the actual session

- Date/time: ____________________
- Environment/build: ____________________
- Instructor/observer: ____________________
- Authorized participant roles or codes: ____________________
- Scenarios performed and actual results: ____________________
- Findings and disposition: ____________________
- Participant feedback: ____________________
- Sign-off / approval reference: ____________________

## Submission note

The report's recommendation is conditional and for continued academic evaluation only. Do not represent the prototype as production-ready or formally accepted until the pending UAT, live reminder verification, dependency review and deployment-readiness work have been completed and documented.
