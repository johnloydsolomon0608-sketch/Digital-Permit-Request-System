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
