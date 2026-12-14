# Week 18 – E3 – Final Examination and Technical Defense

**Student:** John Loyd A. Solomon  
**Project:** Digital Permit Request System  
**Course:** PFEBSIT 002 – Integrative Programming and Technologies 2  
**Assessment:** E3 – Final Examination and Technical Defense

## Week 18 execution summary

A controlled local Flutter Web walkthrough was performed on **December 14, 2026** using a separate SQLite demo copy. The original `backend/data/permits.sqlite` was not selected by the demo backend.

- Backend: Express API at `http://localhost:3000`
- Frontend: Flutter Web in Microsoft Edge at `http://localhost:5000`
- Runtime observed: Windows 11 Home Single Language, Node.js v24.19.0, npm 11.17.0
- Demo database: `backend/data/permits-week18-demo-20261214-161325.sqlite`
- Demo database `quick_check`: `ok`
- Controlled demo permit: `DPR-2026-6757407` (Event Permit)

## Demonstrated workflow

1. Demo Student submitted an Event Permit request.
2. Demo Reviewer requested a revision and supplied a note about providing a more detailed activity schedule.
3. Demo Student opened the resubmission form and resubmitted the request.
4. Demo Reviewer cleared the resubmitted request to **Under Approval**.
5. Demo Approving Officer issued the permit.
6. Demo Inspector changed the use status to **In Use**, then to **Completed**.

**Interpretation note:** The demo record has validity dates December 15–16, 2026. The `Completed` value is a simulated workflow state used to demonstrate the inspector control; it is not evidence that the real-world event already occurred.

## Required screenshots

All nine named screenshot files were confirmed present in `Weekly_Evidence/Week_18/` during the local verification. Keep these files in the Week 18 folder root; the current evidence package uses root-level filenames (not a `screenshots/` subfolder).

| Evidence | Filename | Demonstration point |
|---|---|---|
| W18-E01 | `W18-E01_Student_Permit_Submission.png` | Student submits a controlled permit request. |
| W18-E02 | `W18-E02_Reviewer_Revision_Required.png` | Reviewer requests revision. |
| W18-E03 | `W18-E03_Student_Revision_Required.png` | Student sees Revision Required and the resubmission option. |
| W18-E04 | `W18-E04_Student_Resubmission_Form.png` | Actual resubmission form before submission. |
| W18-E05 | `W18-E05_Student_Resubmission_Completed.png` | Student resubmits; status returns to Submitted. |
| W18-E06 | `W18-E06_Reviewer_Clear_for_Approval.png` | Reviewer clears request to Under Approval. |
| W18-E07 | `W18-E07_Approver_Permit_Issued.png` | Approver issues the permit. |
| W18-E08 | `W18-E08_Inspector_Permit_In_Use.png` | Inspector sets In Use. |
| W18-E09 | `W18-E09_Inspector_Final_Use_Statuses.png` | Inspector view shows the demo record at Completed. |

## Test and verification record

Latest recorded backend regression run (Week 17 evidence, before the Week 18 browser walkthrough):

- `npm test`: **46 passed, 0 failed, 0 skipped**, exit code 0.
- `npm run check`: exit code 0.
- The backend test setup uses SQLite `:memory:`. These results are regression-test evidence, not a production load test and not a new post-demo automated test run.
- Test logs are in `Weekly_Evidence/Week_17/Test_Results/`: `backend-regression-test.txt`, `backend-syntax-check.txt`, and `backend-verification-summary.txt`.

The Week 18 demo database copy passed SQLite `quick_check`. The backend started on port 3000 and Flutter Web loaded in Edge on port 5000. No separate Flutter automated test run was captured during this Week 18 browser walkthrough.

## Actual issues and resolutions during the rehearsal

- First database backup attempt failed because the destination path was not resolved correctly. The corrected backup used the resolved backend data directory and passed `quick_check`.
- Port 3000 was occupied by an existing Node server (PID 45032). The process was stopped gracefully before starting the demo backend.
- Flutter did not detect Chrome as a supported device; Microsoft Edge was detected and used instead.

## Cross-week evidence map

| Week | Evidence area | Verified milestone commit |
|---|---|---|
| Week 13 | Automation recovery and evidence | `2d3b3cd` |
| Week 14 | Secure integration and evidence | `019fad5` |
| Week 15 | Testing and hardening evidence | `3aa90ed` |
| Week 16 | Performance and reliability evidence | `0406116` |
| Week 17 | Initial evidence package | `470af44` |
| Week 17 update | Updated report and backend regression evidence | `da5d0a0` |

**Latest confirmed pushed commit at the time of this report:** `da5d0a0` on `main`. The local working tree still had separate Week 14, Week 18, and application changes pending review; do not treat those changes as already pushed.

## Technical defense study outline

- **Technology stack:** Flutter Web client; Node.js/Express API; SQLite with better-sqlite3 for local persistence. Explain fit for an academic prototype and limitations of local hosting.
- **Architecture/data flow:** Flutter client → authenticated Express API → SQLite. Explain validation, business rules, user roles, and workflow transitions.
- **Security:** JWT authentication, role-based authorization, input validation, scoped notification access, protected configuration, safe logging, and audit records. Never show passwords, tokens, or `.env` secrets.
- **Automation:** scheduled 15-minute cycle; Manila date handling (+8 hours); expiry reminders within the three-day window; duplicate reminder prevention. Distinguish queued notifications from delivered external messages.
- **Testing:** 46 backend regression tests passed; syntax checks passed. Tests use an in-memory database. Do not describe them as production load tests.
- **Deployment/recovery:** local HTTP development only; explain health checks, Week 16 restart/database integrity checks, isolated backup/restore, and isolated Git rollback rehearsal. Production HTTPS/deployment was not verified.
- **Maintenance:** scheduled protected backups, retention/off-device copies, dependency review, secret rotation, log review, regression test reruns, and staging/production hardening.

## Final checklist and remaining work

- [x] Controlled local Flutter Web workflow demonstrated with a separate demo database.
- [x] Nine Week 18 screenshot filenames confirmed present.
- [x] Latest recorded backend regression result documented (46 passed, 0 failed).
- [x] API syntax check documented as passed.
- [ ] Rehearse the fallback-only path separately and record the result.
- [ ] Complete the student’s own viva preparation and contribution reflection.
- [ ] Complete formal stakeholder UAT/sign-off if required by the instructor.
- [ ] Review pending Week 14 HTTPS audit correction and remaining application/script changes.
- [ ] Recheck final repository status and run final required checks before submission.

## Limitations and integrity notes

- The browser walkthrough was a local controlled-data demonstration, not a production deployment.
- No production HTTPS setup or external email/SMS delivery was verified. The reviewed notification setup has no configured external delivery adapter; queued records must not be described as delivered.
- Formal stakeholder UAT and sign-off are not evidenced in this package.
- The demo permit’s `Completed` use status is simulated; its validity dates are December 15–16, 2026.
- Individual contribution reflection and student confirmation must be completed by the student in their own words. Leave signature and instructor verification fields blank until actually signed.
