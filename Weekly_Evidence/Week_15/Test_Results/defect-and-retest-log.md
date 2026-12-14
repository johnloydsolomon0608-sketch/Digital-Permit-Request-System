# Week 15 - Findings, Corrections and Retest Record

Project: Digital Permit Request System
Student: John Loyd A. Solomon
Date: December 14, 2026

## MIG-01 - Flutter Material widget migration

Finding:
The Flutter migration process identified a Material widget migration requirement and an unnecessary const modifier in the login screen.

Correction:
- Updated the Material import to package:material_ui/material_ui.dart.
- Removed the unnecessary const modifier from the email field border declaration.
- Added material_ui as a direct dependency and pinned it to ^1.13.0.

Retest:
- flutter pub get: exit code 0.
- flutter analyze: exit code 0; No issues found.
- flutter test: exit code 0; 2 tests passed.
- flutter build web: exit code 0; build\web created.

Status: RESOLVED AND RETESTED.

## REG-01 - Calendar date validation regression check

Previously implemented correction:
The backend date validator was strengthened to reject impossible calendar dates.

Week 15 retest:
- Test API-12: submit with impossible calendar date returns 400.
- Backend regression suite: 46 passed, 0 failed.

Status: PREVIOUS FIX VERIFIED BY REGRESSION TEST.

## REG-02 - Request and error log data minimization

Previously implemented correction:
Request logging uses the request path and avoids logging query strings, authorization secrets, headers, cookies and request bodies.

Week 15 retest:
- Test API-08: request and error logs omit query strings and authorization secrets.
- Backend regression suite: 46 passed, 0 failed.

Status: PREVIOUS FIX VERIFIED BY REGRESSION TEST.

## Overall retest assessment

All recorded backend and Flutter tests passed.
No failing test was reported in the final backend and Flutter verification outputs.

The results apply to the recorded local development test environment. They do not establish production deployment, HTTPS deployment, or user acceptance testing.
