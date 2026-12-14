# Week 16 - Performance, Reliability and Deployment Evaluation

**Student:** John Loyd A. Solomon  
**Project:** Digital Permit Request System  
**Course:** PFEBSIT 002 - Integrative Programming and Technologies 2  
**Evaluation date:** December 14, 2026  
**Baseline Git commit:** `3aa90ed6e0d797f37facc619addae8576ba68bb2` (Week 15; Week 16 is not yet committed)

## Completed work and actual results

- [x] Defined warm-up, ordinary and peak workloads before measuring.
- [x] Recorded response time, throughput, error rate and backend process resource observations.
- [x] Verified the `/health` endpoint and post-restart health.
- [x] Compared the available development environment with the unavailable separate evaluation/staging/production environment.
- [x] Rehearsed SQLite online backup, isolated restore, backend restart and isolated Git code rollback.
- [x] Wrote a conditional readiness recommendation with limitations.

## Workload model

- Warm-up: 5 sequential requests, excluded from metrics.
- Ordinary: 30 sequential `GET /api/permits` requests.
- Peak: 50 requests using 5 concurrent requests per batch across 10 batches.
- Target: local API at `http://localhost:3000`.
- The test used a read-only permit-list endpoint; it did not create, modify or delete permits.

## Performance results

Both runs had 30/30 ordinary requests and 50/50 peak requests successful, with 0 errors and 0% recorded error rate.

| Scenario | Run 1 average / P95 / throughput | Run 2 average / P95 / throughput |
|---|---|---|
| Ordinary, 30 sequential | 12.00 ms / 16.85 ms / 83.21 req/sec | 13.93 ms / 17.13 ms / 71.72 req/sec |
| Peak, 50 at 5 concurrent | 11.19 ms / 20.69 ms / 342.56 req/sec | 11.38 ms / 19.96 ms / 339.51 req/sec |

Run 1's output was complete but its first PowerShell wrapper did not capture a usable exit code. Run 2 was separately repeated and captured exit code **0**; its standard error output was empty. Both runs are retained separately and not averaged together.

## Resource observations

From the first performance run: 10 samples at approximately 100 ms; CPU time delta 0.50 seconds; peak working set 26.39 MB; peak private memory 64.84 MB; peak thread count 12. These are backend-process observations, not system-wide measurements.

## Reliability and recovery

- Health endpoint: `status: ok` for `digital-permit-api`.
- Source database `quick_check`: PASS.
- Backup `integrity_check`: PASS.
- Isolated restored database `integrity_check`: PASS.
- Backup and restored table counts matched: users 5, permits 3, notifications 15, audit_logs 17.
- After graceful backend restart: health `ok`, database integrity `ok`, and all four table counts matched the pre-restart baseline.
- Isolated Git rollback: checked out previous commit `019fad5`, verified backend source, and returned to `3aa90ed`. This did not alter the main working tree or live database.

Raw SQLite backups are local-only and are excluded from this package and should remain Git-ignored. Do not upload the `.sqlite`, `-wal` or `-shm` backup files to a public repository.

## Environment and readiness limits

Development machine: Windows 11 Home Single Language; Intel Core i3-1115G4 @ 3.00 GHz; 7.78 GB installed RAM; Node.js 24.19.0; npm 11.17.0; Express; SQLite using better-sqlite3 in WAL mode.

No separate staging or production environment was verified. HTTPS was not configured or tested. A dedicated monitoring dashboard/production alerting was not verified. The measured workload is a small local smoke test and does not establish production capacity. No production deployment rollback was performed.

**Conditional recommendation:** suitable for continued local academic evaluation and controlled demonstration based on the recorded checks; not yet production-ready until staging, HTTPS, operational monitoring, representative load testing, backup retention/off-device copies, and deployment rollback are validated.

## Evidence files

- `Test_Results/workload-model.md`
- `Test_Results/environment-inventory.txt`
- `Test_Results/health-check.txt`
- `Test_Results/performance-run-comparison.md`
- `Test_Results/performance-smoke-test.txt` (Run 1)
- `Test_Results/performance-smoke-test-exit-verified.txt` (Run 2)
- `Test_Results/performance-exit-verification.txt`
- `Test_Results/resource-usage-summary.txt`
- `Test_Results/backup-recovery-log.txt`
- `Test_Results/backup-recovery-summary.json`
- `Test_Results/reliability-before-restart.txt`
- `Test_Results/reliability-after-restart.txt`
- `Test_Results/restart-record-comparison.csv`
- `Test_Results/environment-comparison.md`
- `Test_Results/git-rollback-rehearsal.txt`

## Screenshots - genuine capture pending

Capture genuine screenshots and save in `screenshots/`:

1. `W16-E01_Performance_Results.png` - workload model and ordinary/peak metrics.
2. `W16-E02_Resource_Environment.png` - environment inventory and process resource summary.
3. `W16-E03_Health_Restart_Recovery.png` - pre/post restart health and count comparison.
4. `W16-E04_SQLite_Backup_Restore.png` - online backup and isolated restore checks.
5. `W16-E05_Git_Rollback_Readiness.png` - isolated Git rollback and limitations/readiness summary.

Do not create or substitute simulated screenshots. The Word evidence report lists these captures as pending until the genuine images are saved.

## Main report

- `Week_16_Evidence_Report.docx`

## Submission status

The report and text evidence are prepared. Screenshot capture, final review, selective Git staging and Week 16 commit/push are still pending. Student signature and instructor verification must be completed by the relevant people.
