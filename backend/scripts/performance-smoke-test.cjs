const { performance } = require("node:perf_hooks");

const BASE = "http://localhost:3000";
const EMAIL = process.env.PERF_EMAIL;
const PASSWORD = process.env.PERF_PASSWORD;

if (!EMAIL || !PASSWORD) {
  console.error("Set PERF_EMAIL and PERF_PASSWORD first.");
  process.exit(1);
}

async function main() {
  const login = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD })
  });

  if (!login.ok) throw new Error(`Login failed: HTTP ${login.status}`);

  const { token } = await login.json();
  const headers = { Authorization: `Bearer ${token}` };

  async function request() {
    const start = performance.now();
    try {
      const response = await fetch(`${BASE}/api/permits`, { headers });
      await response.arrayBuffer();
      return {
        ms: performance.now() - start,
        status: response.status,
        ok: response.ok
      };
    } catch {
      return { ms: performance.now() - start, status: 0, ok: false };
    }
  }

  function report(name, results, elapsed) {
    const times = results.map(x => x.ms).sort((a, b) => a - b);
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    const p95 = times[Math.ceil(times.length * 0.95) - 1];
    const errors = results.filter(x => !x.ok).length;

    console.log(`\n${name}`);
    console.log(`Requests: ${results.length}`);
    console.log(`Successful: ${results.length - errors}`);
    console.log(`Errors: ${errors}`);
    console.log(`Min: ${times[0].toFixed(2)} ms`);
    console.log(`Average: ${avg.toFixed(2)} ms`);
    console.log(`P95: ${p95.toFixed(2)} ms`);
    console.log(`Max: ${times.at(-1).toFixed(2)} ms`);
    console.log(`Throughput: ${(results.length / (elapsed / 1000)).toFixed(2)} req/sec`);
  }

  for (let i = 0; i < 5; i++) await request();

  const normalStart = performance.now();
  const normal = [];
  for (let i = 0; i < 30; i++) normal.push(await request());
  report("NORMAL WORKLOAD - 30 sequential requests", normal,
    performance.now() - normalStart);

  const peakStart = performance.now();
  const peak = [];
  for (let i = 0; i < 10; i++) {
    peak.push(...await Promise.all(
      Array.from({ length: 5 }, () => request())
    ));
  }
  report("PEAK WORKLOAD - 50 requests, 5 concurrent", peak,
    performance.now() - peakStart);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
