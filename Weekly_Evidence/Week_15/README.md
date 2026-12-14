# Week 15 - IA6 - Testing and Hardening

**Student:** John Loyd A. Solomon
**Project:** Digital Permit Request System
**Course:** PFEBSIT 002 - Integrative Programming and Technologies 2
**Date:** December 14, 2026

## Completed checklist

- [x] Prepare requirement-to-test traceability.
- [x] Run functional, invalid-input and boundary tests.
- [x] Run authentication, authorization and security tests.
- [x] Run Flutter widget/unit tests and backend/API tests.
- [x] Record corrections, fixes and retest results.
- [x] Preserve regression evidence and actual command output.

## Actual verification results

| Verification | Recorded result |
|---|---|
| Backend/API tests | 46 passed, 0 failed |
| Backend syntax check | Exit code 0 |
| Flutter dependency resolution | Exit code 0 |
| Flutter analyzer | No issues found |
| Flutter tests | 2 passed |
| Flutter Web build | Successful |
| Material UI dependency | `material_ui: ^1.13.0` |

Environment: Node.js v24.19.0, npm 11.17.0, Flutter 3.50.3 stable.

## Test result files

- `Test_Results/backend-api-tests.txt`
- `Test_Results/backend-execution-summary.txt`
- `Test_Results/backend-syntax-check.txt`
- `Test_Results/flutter-pub-get-pinned.txt`
- `Test_Results/flutter-analyze-pinned.txt`
- `Test_Results/flutter-tests-pinned.txt`
- `Test_Results/flutter-build-web-pinned.txt`
- `Test_Results/test-environment.txt`
- `Test_Results/traceability-matrix.csv`
- `Test_Results/traceability-matrix.md`
- `Test_Results/defect-and-retest-log.md`
- `Test_Results/final-verification-summary.txt`

The earlier `Test_Results/execution-summary.txt` is retained as historical output from an initial evidence-capture attempt. Its initial path/analyzer exit codes were superseded by the later successful verification outputs listed above.

## Genuine screenshot evidence

All nine original screenshot captures for five evidence IDs are included in `screenshots/`:

- **W15-E01:** Backend regression result (46 passed, 0 failed).
- **W15-E02:** Three captures showing validation, authentication, authorization, safe logging and rate-limiting checks.
- **W15-E03:** Two Flutter tests passed (login screen widget and API error-message unit test).
- **W15-E04:** Flutter analyzer and successful standard Web build.
- **W15-E05:** Three captures showing the traceability coverage and sample cases.

See `screenshots/SCREENSHOT_INDEX.txt` for the full file list.

## Limitations and remaining submission steps

Results are from the local development environment only. No production deployment, HTTPS deployment test or user acceptance approval is claimed. The standard Flutter Web build succeeded; the Wasm dry-run message was informational.

Git commit hash: See the Week 15 commit in repository history.
Student signature/date and instructor verification: to be completed on the final report.
