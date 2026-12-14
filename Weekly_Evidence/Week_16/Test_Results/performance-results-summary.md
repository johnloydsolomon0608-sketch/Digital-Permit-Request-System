# Week 16 - Actual Performance Test Results

Project: Digital Permit Request System
Date: December 14, 2026
Target: Local Express API, GET /api/permits
Test environment: Windows 11 local development

## Ordinary workload
Execution: 30 sequential requests

Requests: 30
Successful: 30
Errors: 0
Error rate: 0%

Minimum response time: 3.16 ms
Average response time: 12.00 ms
P95 response time: 16.85 ms
Maximum response time: 16.87 ms
Throughput: 83.21 requests/second

## Peak workload
Execution: 50 requests, 5 concurrent per batch

Requests: 50
Successful: 50
Errors: 0
Error rate: 0%

Minimum response time: 2.48 ms
Average response time: 11.19 ms
P95 response time: 20.69 ms
Maximum response time: 22.49 ms
Throughput: 342.56 requests/second

## Resource usage observations

Resource samples collected: 10
Sampling interval: approximately 100 ms

CPU time at start: 4.5938 seconds
CPU time at end: 5.0938 seconds
CPU time delta: 0.50 seconds

Peak working set: 26.39 MB
Peak private memory: 64.84 MB
Peak thread count: 12

## Execution notes

The performance script produced complete ordinary and peak workload
metrics. The standard output contained both workload summaries.
The standard error file was empty.

The PowerShell Start-Process wrapper did not display a usable
process exit code in the recorded output. The exit code is therefore
marked as not captured rather than assumed.

## Interpretation and limitations

All 80 measured GET requests returned successful responses.
No request errors were recorded during either workload.

These measurements describe one local development run only.
They are not production capacity guarantees or a formal
multi-user load test. Results can vary with machine activity,
database contents and environment configuration.

Health endpoint checks are recorded separately.
