# Week 16 - Development and Evaluation Environment Comparison

Development: Windows 11 Home Single Language; Intel Core i3-1115G4 @ 3.00 GHz; 7.78 GB RAM; Node.js 24.19.0; npm 11.17.0; Express; SQLite/better-sqlite3 with WAL mode; local HTTP on port 3000.

Evaluation: no separate staging or production environment was available or verified. Results apply only to the local development machine.

Health/monitoring: `/health` returned `ok`; CPU and memory sampled externally at process level. No dedicated monitoring dashboard or metrics endpoint was verified.

Limitations: no staging deployment, production deployment, configured HTTPS certificate/key, or production rollback test.
