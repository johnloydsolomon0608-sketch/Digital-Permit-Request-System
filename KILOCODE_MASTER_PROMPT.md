# Kilo Code – Continue and Verify This Project

You are working inside the existing `Digital_Permit_Request_System` workspace for John Loyd A. Solomon.

Read these files first:
- `README.md`
- `documentation/Architecture/architecture.md`
- `documentation/Data_Flow/data-flow.md`
- `backend/docs/automation-policy.md`
- `backend/docs/openapi.yaml`
- all six folders under `Weekly_Evidence/`

The professor's Project 32 guide requires:
- Project scope: application, validation, review, revision, approval, issuance, use status and expiration.
- Week 13 SA7: approval routing, expiry reminders, automatic status expiration, exception escalation, workflow boundary, trigger decision, Flutter Web screen flow, API contract, retry/recovery policy, structured logs, recovered transient failure, permanent failure routed for human action, maintainability note.
- Week 14 SA8 and IA5: authentication, role-based authorization, HTTPS, protected configuration, input validation, safe logging, data minimization, adverse security demonstrations and residual risk.
- Week 15 IA6: traceable functional, invalid-input, boundary, interoperability, authentication, authorization, reliability and security tests; Flutter UI and backend/API tests; fixes and regression evidence.
- Week 16: ordinary/peak workload, response time, throughput, errors, resource use, monitoring/health signals, environment comparison, rollback/recovery, conditional readiness recommendation.
- Week 17 SA9 and AS3: UAT, findings/dispositions, retest, OpenAPI, repository guidance, architecture alternatives, final recommendation, limitations and maintenance.
- Week 18 E3: complete Flutter Web demonstration with controlled data and fallback, evidence map, technical defense, individual viva and contribution reflection.

## Instructions
1. Inspect the current source and identify compile/runtime issues before changing architecture.
2. Preserve the existing Flutter Web + Express REST API + SQLite architecture unless a documented technical reason requires a change.
3. Implement missing workflow behavior completely, including requester resubmission after Revision Required.
4. Enforce all role checks on the backend; UI hiding is not security.
5. Use parameterized SQL, validate all input, avoid logging credentials/tokens, and keep secrets in `.env`.
6. Add tests for each defect or feature. Run `npm test`, `npm run check`, `flutter analyze`, and `flutter test`.
7. Fix test failures and rerun the original failing tests. Save actual output in weekly evidence; never invent a pass.
8. Check OpenAPI matches every implemented endpoint.
9. Add responsive UI states: loading, empty, validation, unauthorized, network error and server error.
10. Add evidence templates and screenshot guidance, but do not create fake screenshots or fake user approvals.
11. Update README and maintenance notes whenever behavior or setup changes.
12. Do not commit `.env`, real credentials, real personal data, or unapproved institutional records.
13. For each completed week, update `WEEKLY_PROGRESS.md` and its matching evidence report. Commit only the work that actually exists for that milestone.
14. Do not declare production readiness. This is an academic prototype until reviewed, tested and approved.

## Required final handoff
Report:
- files changed;
- commands executed and their actual exit status;
- tests passed/failed/not run;
- known defects and residual risks;
- manual setup still required;
- evidence still needing a real screenshot, measurement, UAT or instructor sign-off.
