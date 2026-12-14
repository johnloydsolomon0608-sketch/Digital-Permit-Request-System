# Week 16 - Performance Run Comparison

| Scenario | Metric | Run 1 | Run 2 (exit code 0) |
|---|---|---:|---:|
| Ordinary 30 sequential | Requests / successful / errors | 30 / 30 / 0 | 30 / 30 / 0 |
| Ordinary | Error rate | 0% | 0% |
| Ordinary | Min / Average / P95 / Max (ms) | 3.16 / 12.00 / 16.85 / 16.87 | 2.19 / 13.93 / 17.13 / 21.80 |
| Ordinary | Throughput (req/sec) | 83.21 | 71.72 |
| Peak 50, 5 concurrent | Requests / successful / errors | 50 / 50 / 0 | 50 / 50 / 0 |
| Peak | Error rate | 0% | 0% |
| Peak | Min / Average / P95 / Max (ms) | 2.48 / 11.19 / 20.69 / 22.49 | 1.46 / 11.38 / 19.96 / 21.77 |
| Peak | Throughput (req/sec) | 342.56 | 339.51 |

Both runs recorded zero request errors. Run 1's initial wrapper did not capture a usable exit code. Run 2 captured exit code 0 and had empty stderr. Results are retained separately; no averaging across runs was performed.
