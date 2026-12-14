# Week 16 - Performance Workload Model

Target: local backend API `http://localhost:3000`, endpoint `GET /api/permits`.

- Warm-up: 5 sequential requests, excluded from measurements.
- Ordinary: 30 sequential requests.
- Peak: 50 requests, 5 concurrent per batch, 10 batches.

Metrics: min, average, P95, max response time; successes/errors/error rate; throughput; backend process CPU time, working set, private memory and thread count.

Safety: read-only list endpoint; no permit records were created, modified or deleted. Local academic smoke test only; not a production load test.
