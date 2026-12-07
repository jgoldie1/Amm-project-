import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Local/staging only. Never bypass existing release gates.
const cwd = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(path.join(cwd, 'package.json'), 'utf8'));
const stages = ['check', ...Object.keys(manifest.scripts).filter(k => k.endsWith(':check')), 'e2e'];
const results = [];
const start = new Date().toISOString();
for (const stage of [...new Set(stages)]) {
  const began = Date.now();
  const env = { ...process.env };
  // Do not allow inherited production browser targets in this runner. Use sandbox credentials only.
  delete env.TRYAMM_BASE_URL;
  delete env.E2E_BASE_URL;
  const run = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', stage], {
    cwd, env, stdio: 'inherit', timeout: 20 * 60 * 1000
  });
  results.push({ stage, status: run.status === 0 && !run.error ? 'passed' : 'failed',
    exitCode: run.status, signal: run.signal, error: run.error?.code ?? null, durationMs: Date.now() - began });
}
const passed = results.every(r => r.status === 'passed');
const report = { schemaVersion: 1, startedAt: start, finishedAt: new Date().toISOString(),
  scope: 'existing application contracts and local browser suite',
  passed, results, limitations: ['Not a 1000-button certification', 'No live payment certification',
    'No independent blockchain audit', 'No physical-device or visual certification'] };
const dir = path.join(cwd, 'playwright-report');
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, 'super-vquantum-summary.json'), JSON.stringify(report, null, 2));
process.exitCode = passed ? 0 : 1;
