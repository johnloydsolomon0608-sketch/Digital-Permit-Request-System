# Deployment and Recovery Evaluation – Week 16

## Local evaluation
Run the API and Flutter Web client on the same development machine using controlled data. Capture machine specification, Node/Flutter versions, database size, test workload, start/end time, response-time samples, throughput, errors and resource usage.

## Health and recovery
- Health endpoint: `/health`.
- API process restart: stop and restart `npm run dev`.
- Database recovery: stop API, copy the SQLite database file, restart and verify records.
- Rollback: revert to the last verified Git commit and reinstall dependencies.
- Record every recovery attempt and observed result.

## Readiness statement
Use a conditional recommendation only after the workload, health, recovery and security checks have been performed. A local prototype is not production-ready by default.
