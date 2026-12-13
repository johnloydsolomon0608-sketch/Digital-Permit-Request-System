# Demonstration Guide

Use only the local demo accounts and fictional data.

1. Start backend and Flutter Web.
2. Sign in as `student@permit.local` and create a permit with a future date range.
3. Sign out and sign in as `reviewer@permit.local`; clear the submitted request for officer approval or request revision.
4. If revision is requested, sign in as requester and use the resubmission API (PATCH `/api/permits/{id}/resubmit`) with updated purpose/location.
5. Sign in as `approver@permit.local` and issue the cleared permit.
6. Sign in as `inspector@permit.local` and update use status.
7. Demonstrate expiry logic in a controlled test database by setting an issued permit end date to a past date, then call the automation function from a test harness or wait for the scheduled scan. Do not alter actual evidence data without documenting the controlled setup.
8. Show audit records and queued notifications.

Important: the current Flutter interface includes requester submission, review actions, issue actions and use-status controls. Resubmission is currently available through the API but needs a corresponding Flutter UI screen before calling the frontend complete. Use Kilo Code to finish that UI and add tests.
