# Week 15 - Requirements Traceability Matrix

Project: Digital Permit Request System
Student: John Loyd A. Solomon
Course: PFEBSIT 002 - Integrative Programming and Technologies 2
Date: December 14, 2026

## Execution coverage

- Backend/API test cases: 46
- Flutter tests: 2
- Total listed test cases: 48
- Recorded result: All listed test cases passed.

| Case ID | Requirement | Actual Test Case | Test Type | Result |
|---|---|---|---|---|
| API-01 | R01 - API health and availability | GET /health returns ok | Functional | PASS |
| API-02 | R02 - Login and credential validation | login with wrong password returns 401 | Invalid input and authentication | PASS |
| API-03 | R02 - Login and credential validation | login with missing fields returns 400 | Invalid input and authentication | PASS |
| API-04 | R02 - Login and credential validation | login with malformed email returns 400 | Invalid input and authentication | PASS |
| API-05 | R03 - Authentication and token security | protected permit list requires authentication | Authentication and security | PASS |
| API-06 | R03 - Authentication and token security | invalid token returns 401 | Authentication and security | PASS |
| API-07 | R03 - Authentication and token security | expired token returns 401 | Authentication and security | PASS |
| API-08 | R04 - Safe request and error logging | request and error logs omit query strings and authorization secrets | Security and data minimization | PASS |
| API-09 | R03 - Authentication and token security | login as student and fetch current user | Authenticated session | PASS |
| API-10 | R05 - Permit input and date validation | submit with missing purpose returns 400 | Invalid input and boundary validation | PASS |
| API-11 | R05 - Permit input and date validation | submit with end date before start date returns 400 | Invalid input and boundary validation | PASS |
| API-12 | R05 - Permit input and date validation | submit with impossible calendar date returns 400 | Invalid input and boundary validation | PASS |
| API-13 | R05 - Permit input and date validation | submit with malformed date returns 400 | Invalid input and boundary validation | PASS |
| API-14 | R05 - Permit input and date validation | submit with non-array requirements returns 400 | Invalid input and boundary validation | PASS |
| API-15 | R06 - Permit submission and requester access | requester submits a valid permit | Functional, authorization and data isolation | PASS |
| API-16 | R06 - Permit submission and requester access | approver cannot submit a permit (role check) | Functional, authorization and data isolation | PASS |
| API-17 | R06 - Permit submission and requester access | requester sees only own permits | Functional, authorization and data isolation | PASS |
| API-18 | R06 - Permit submission and requester access | invalid permit id returns 400 | Functional, authorization and data isolation | PASS |
| API-19 | R06 - Permit submission and requester access | requester cannot read another requester permit | Functional, authorization and data isolation | PASS |
| API-20 | R07 - Review, revision and resubmission workflow | review with unsupported decision returns 400 | Functional, invalid input and state validation | PASS |
| API-21 | R07 - Review, revision and resubmission workflow | revision decision without notes returns 400 | Functional, invalid input and state validation | PASS |
| API-22 | R07 - Review, revision and resubmission workflow | reviewer requests revision | Functional, invalid input and state validation | PASS |
| API-23 | R07 - Review, revision and resubmission workflow | resubmit without purpose returns 400 | Functional, invalid input and state validation | PASS |
| API-24 | R07 - Review, revision and resubmission workflow | requester resubmits after Revision Required | Functional, invalid input and state validation | PASS |
| API-25 | R07 - Review, revision and resubmission workflow | resubmit when not awaiting revision returns 409 | Functional, invalid input and state validation | PASS |
| API-26 | R07 - Review, revision and resubmission workflow | reviewer clears the resubmitted request | Functional, invalid input and state validation | PASS |
| API-27 | R07 - Review, revision and resubmission workflow | reviewing a request that is no longer Submitted returns 409 | Functional, invalid input and state validation | PASS |
| API-28 | R08 - Permit issuance and inspector use status | approver issues a cleared request | Functional and state-transition validation | PASS |
| API-29 | R08 - Permit issuance and inspector use status | issuing again returns 409 | Functional and state-transition validation | PASS |
| API-30 | R08 - Permit issuance and inspector use status | inspector updates use status on an issued permit | Functional and state-transition validation | PASS |
| API-31 | R08 - Permit issuance and inspector use status | use status on a non-issued permit returns 409 | Functional and state-transition validation | PASS |
| API-32 | R09 - Notification access and ownership | requester notifications are scoped to the requester | Authorization and data scoping | PASS |
| API-33 | R09 - Notification access and ownership | reviewer notifications are scoped to the reviewer | Authorization and data scoping | PASS |
| API-34 | R10 - Audit log access control | requester cannot access audit logs | Role-based authorization | PASS |
| API-35 | R10 - Audit log access control | admin can access audit logs | Role-based authorization | PASS |
| API-36 | R11 - Scheduled expiration and reminders | scheduled expiration transitions overdue issued permits | Automation and functional | PASS |
| API-37 | R11 - Scheduled expiration and reminders | scheduled scan creates reminders with correct remaining days | Automation and functional | PASS |
| API-38 | R09 - Notification delivery and recovery | notification stays queued when no delivery provider is configured | Delivery, retry, authorization and validation | PASS |
| API-39 | R09 - Notification delivery and recovery | notification is marked Delivered after successful delivery | Delivery, retry, authorization and validation | PASS |
| API-40 | R09 - Notification delivery and recovery | transient failure is retried and can later succeed | Delivery, retry, authorization and validation | PASS |
| API-41 | R09 - Notification delivery and recovery | permanent delivery failure is routed to Manual Review | Delivery, retry, authorization and validation | PASS |
| API-42 | R09 - Notification delivery and recovery | notification moves to Manual Review after three failed attempts | Delivery, retry, authorization and validation | PASS |
| API-43 | R09 - Notification delivery and recovery | only admin can view the Manual Review notification queue | Delivery, retry, authorization and validation | PASS |
| API-44 | R09 - Notification delivery and recovery | admin can manually retry a notification in Manual Review | Delivery, retry, authorization and validation | PASS |
| API-45 | R09 - Notification delivery and recovery | manual retry rejects invalid ids, missing notifications and non-review status | Delivery, retry, authorization and validation | PASS |
| API-46 | R12 - Login rate limiting | login rate limit returns 429 after 10 requests in the window | Security and boundary | PASS |
| UI-01 | R13 - Login interface presentation | Login screen displays system title | Flutter widget test | PASS |
| UI-02 | R14 - API error message handling | messageFor maps API exceptions to user-facing messages | Flutter unit test | PASS |
## Evidence references

- Backend test output: Test_Results/backend-api-tests.txt
- Backend syntax check: Test_Results/backend-syntax-check.txt
- Flutter analyzer: Test_Results/flutter-analyze-pinned.txt
- Flutter tests: Test_Results/flutter-tests-pinned.txt
- Flutter Web build: Test_Results/flutter-build-web-pinned.txt
- CSV version: Test_Results/traceability-matrix.csv

Note: The matrix records the test cases observed in the saved execution output. It does not claim exhaustive coverage of every possible input or production deployment scenario.
