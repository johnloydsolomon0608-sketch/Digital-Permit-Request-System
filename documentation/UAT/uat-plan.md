# User Acceptance Test Plan – Week 17

Use representative testers only with instructor permission and controlled sample data. Record tester role (not unnecessary personal details), scenario, expected outcome, observed outcome, issue, disposition, retest and sign-off.

Scenarios:
1. Requester submits a complete permit.
2. Requester checks request status.
3. Reviewer clears a request for officer approval.
4. Reviewer requests revision with notes.
5. Approving officer issues a cleared request.
6. Inspector records use status.
7. Expired permit is no longer shown as active.
8. Unauthorized role is blocked.

UAT has not been performed by generating this template. Obtain actual participant feedback and approval before reporting acceptance.

## Preliminary Controlled Test Results

These results are based on controlled tests performed by the project developer. They are not stakeholder UAT results or formal acceptance.

| Test Scenario | Actual Observation | Result |
|---|---|---|
| Requester submits a complete permit | Permit request was successfully submitted. | Passed |
| Requester checks request status | Request status changed throughout the workflow. | Passed |
| Reviewer clears a request | Request moved to Under Approval. | Passed |
| Reviewer requests revision | Revision Required status and notes were recorded. | Passed |
| Approving officer issues a permit | Permit was successfully issued. | Passed |
| Inspector records use status | Permit status changed to In Use and Completed. | Passed |
| Expired permit automation | Automated expiration test passed in backend tests. | Passed |
| Unauthorized role is blocked | Unauthorized requests were rejected in backend tests. | Passed |

## Security Finding and Retest

**Finding:** The initial notification access test showed that a reviewer could retrieve notifications belonging to a requester.

**Corrective Action:** The notification API was updated to return records belonging only to the authenticated user.

**Retest Evidence:**
- Backend regression tests: 34 passed, 0 failed.
- Reviewer live API check: 0 notifications returned.
- Student live API check: 6 notifications returned, all belonging to user ID 2.

**Disposition:** Corrected and regression-tested.

**Limitation:** Formal stakeholder UAT and participant sign-off remain pending.