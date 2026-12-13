# Week 13 – SA7 – Approval Routing, Automation and Recovery

**Student:** John Loyd A. Solomon  
**Project:** Digital Permit Request System  
**Course:** PFEBSIT 002 – Integrative Programming and Technologies 2  
**Evidence date:** December 14, 2026

## Status

Backend implementation, controlled Flutter Web permit workflow, Swagger API contract, test outputs, and evidence screenshots have been recorded. Final Git commit/push verification is still pending.

## Completed activities

- [x] Confirmed permit workflow boundaries and intended roles.
- [x] Verified Student submission, Reviewer clearance, Approver issuance, and Inspector use-status control in Flutter Web.
- [x] Implemented/verified three-day expiry reminder queueing and scheduled status expiration through backend tests.
- [x] Implemented bounded notification retry with delays of one minute and five minutes and a maximum of three attempts.
- [x] Routed permanent and exhausted failures to the admin-only Manual Review queue.
- [x] Added admin manual retry endpoint and audit record.
- [x] Added structured logs and backward-compatible notification columns.
- [x] Documented the API contract in Swagger, including the two admin notification endpoints.
- [x] Verified CORS preflight handling after excluding `OPTIONS` requests from the login rate limit.
- [x] Recorded backend and Flutter test/build outputs.

## Verification summary

| Check | Result |
|---|---|
| `npm run check` | Passed |
| `npm test` | 43 passed, 0 failed |
| `flutter analyze` | 5 informational findings recorded; review notes in `Test_Results/flutter-analyze.txt` |
| `flutter test` | All 2 tests passed |
| `flutter build web` | Successful; `frontend/build/web` created |
| CORS `OPTIONS` preflight | 204; allowed origin `http://localhost:5000` |
| Database migration | Existing columns retained; `last_attempt_at`, `last_error`, `delivered_at` verified |

## Folder contents

### Main documents
- `Week_13_Evidence_Report.docx`
- `Week_13_Evidence_Report.md`
- `README.md`

### Test_Results
- `backend-check.txt`
- `backend-tests.txt`
- `cors-preflight.txt`
- `flutter-analyze.txt`
- `flutter-tests.txt`
- `flutter-build-web.txt`

### Logs
- `notification-recovery-log.txt`

### Screenshots
1. `01_Backend_Test_Summary.png`
2. `02_Database_Migration_Columns.png`
3. `03_Notification_Recovery_Logs.png`
4. `04_Flutter_Web_Login.png`
5. `05_Flutter_Web_Student_Dashboard.png`
6. `06_Flutter_Web_Reviewer_Dashboard.png`
7. `07_Flutter_Web_Submitted_Test_Request.png`
8. `08_Reviewer_Approval_Actions.png`
9. `09_Reviewer_Clear_for_Approval.png`
10. `10_Approver_Issue_Permit_Action.png`
11. `11_Approver_Permit_Issued.png`
12. `12_Inspector_Use_Status_Control.png`
13. `13_Swagger_API_Contract.png`
14. `14_Swagger_Admin_Notification_Endpoints.png`

## Important limitations

- No external email/SMS provider is configured. Delivery success and failure cases were tested with controlled adapters; they do not establish external message delivery.
- Admin Manual Review and manual retry are implemented and tested as backend API endpoints. A dedicated Flutter admin notification screen was not found in the inspected `main.dart`.
- Flutter analysis reported five informational findings; see the saved analyzer output.

## Remaining action

- [ ] Verify the final Git commit and push this updated Week 13 evidence package.
- [ ] Continue the remaining Week 14–18 evidence tasks.

Do not mark unperformed deployment, provider integration, or UI work as complete. Keep credentials, tokens, and `.env` values out of screenshots and evidence files.
