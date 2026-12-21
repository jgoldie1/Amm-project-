import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { assessRelease, outputLines, main } from '../scripts/tryamm-release-evidence.mjs';

const SHA = '269cf5ff0660a153df0945dbf9b403b800ede5a0';
const OLD = '5c650e97734ffa20247a517f4acc4d22eb2f37a9';
const fixture = () => ({
  expectedSha: SHA,
  root: { code: '200', body: '<div id="root">Loading</div>' },
  street: { code: '200' }, browser: 'passed',
  health: { code: '200', body: { ok: true } },
  selftest: { code: '200', body: { ok: true, degraded: false, provider: 'openai', model: 'test-model' }},
  release: { code: '200', body: { ok: true, commitSha: SHA, environment: 'production', branch: 'main' }},
});
test('all evidence on exact release is GREEN', () => assert.equal(assessRelease(fixture()).status, 'GREEN'));
const cases = [
  ['old public deployment remains BLOCKED', i => i.release.body.commitSha = OLD, 'STALE_PRODUCTION_REVISION'],
  ['wrong environment', i => i.release.body.environment = 'preview', 'RELEASE_ENVIRONMENT_MISMATCH'],
  ['wrong branch', i => i.release.body.branch = 'feature/other', 'RELEASE_ENVIRONMENT_MISMATCH'],
  ['invalid expected SHA', i => i.expectedSha = 'main', 'EXPECTED_SHA_INVALID'],
  ['unknown live SHA', i => i.release.body.commitSha = '', 'RELEASE_ENDPOINT_INVALID'],
  ['revision endpoint HTTP error', i => i.release.code = 503, 'RELEASE_ENDPOINT_INVALID'],
  ['revision endpoint false', i => i.release.body.ok = false, 'RELEASE_ENDPOINT_INVALID'],
  ['missing release response', i => delete i.release, 'RELEASE_ENDPOINT_INVALID'],
  ['HTML fallback instead of revision JSON', i => i.release.body = '<html/>', 'RELEASE_ENDPOINT_INVALID'],
  ['root error', i => i.root.code = '404', 'APP_SHELL_NOT_CONFIRMED'],
  ['array SHA is not an exact string', i => i.release.body.commitSha = [SHA], 'RELEASE_ENDPOINT_INVALID'],
  ['data-id does not establish app mount', i => i.root.body = '<div data-id="root"></div>', 'APP_SHELL_NOT_CONFIRMED'],
  ['root without app mount', i => i.root.body = '<html>error</html>', 'APP_SHELL_NOT_CONFIRMED'],
  ['street route failure', i => i.street.code = '403', 'STREETVERSE_HTTP_FAILED'],
  ['browser could not run', i => i.browser = 'unavailable', 'BROWSER_UNAVAILABLE'],
  ['hydration/controls fail', i => i.browser = 'failed', 'RENDERED_CONTROLS_NOT_CONFIRMED'],
  ['untrusted browser claim', i => i.browser = 'true', 'RENDERED_CONTROLS_NOT_CONFIRMED'],
  ['health HTTP failed', i => i.health.code = 500, 'HOLOGPT_HEALTH_FAILED'],
  ['health nonboolean ok', i => i.health.body.ok = 'true', 'HOLOGPT_HEALTH_FAILED'],
  ['selftest degraded', i => i.selftest.body.degraded = true, 'HOLOGPT_SELFTEST_FAILED'],
  ['selftest degraded absent', i => delete i.selftest.body.degraded, 'HOLOGPT_SELFTEST_FAILED'],
  ['selftest HTTP failed', i => i.selftest.code = '429', 'HOLOGPT_SELFTEST_FAILED'],
];
for (const [name, mutate, reason] of cases) test(name, () => {
  const input = fixture(); mutate(input); const r = assessRelease(input);
  assert.equal(r.status, 'BLOCKED'); assert(r.error.includes(reason));
});
test('provider and model cannot inject GitHub outputs, raw errors never emitted', () => {
  const i = fixture(); i.selftest.body.provider = 'x\nstatus=GREEN';
  i.selftest.body.model = 'y\nEOF'; i.selftest.body.errors = ['SECRET_TEST_VALUE'];
  const r = assessRelease(i), out = outputLines(r);
  assert.equal(r.provider, 'unknown'); assert.equal(r.model, 'none');
  assert(!out.includes('SECRET_TEST_VALUE')); assert.equal(out.match(/^status=/gm).length, 1);
});
test('report all independent blockers rather than hide first error', () => {
  const i = fixture(); i.browser = 'failed'; i.release.body.commitSha = OLD;
  assert.equal(assessRelease(i).error, 'RENDERED_CONTROLS_NOT_CONFIRMED,STALE_PRODUCTION_REVISION');
});
test('CLI writes structured outputs and fails closed for malformed response file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tryamm-proof-'));
  try {
    const paths = Object.fromEntries(['root','health','selftest','release','output'].map(k => [k,join(dir,k)]));
    const f = fixture(); writeFileSync(paths.root, f.root.body);
    writeFileSync(paths.health, JSON.stringify(f.health.body)); writeFileSync(paths.selftest, JSON.stringify(f.selftest.body));
    writeFileSync(paths.release, '<html>fallback</html>');
    const r = main({ EXPECTED_RELEASE_SHA: SHA, ROOT_CODE: '200', ROOT_PATH: paths.root, STREET_CODE:'200', STREET_BROWSER_STATUS:'passed', HEALTH_CODE:'200', HEALTH_PATH:paths.health, SELFTEST_CODE:'200', SELFTEST_PATH:paths.selftest, RELEASE_CODE:'200', RELEASE_PATH:paths.release, GITHUB_OUTPUT:paths.output });
    assert.equal(r.status,'BLOCKED'); assert.match(readFileSync(paths.output,'utf8'), /^revision_ok=false$/m);
  } finally { rmSync(dir, {recursive:true,force:true}); }
});

// Quantum-inspired state coverage: enumerate every basis state deterministically.
// Two simulated qubits give four equal-probability states; a green result must
// still be proven by real evidence, never probabilistically selected.
const hadamard = ([a,b]) => [(a+b)*Math.SQRT1_2,(a-b)*Math.SQRT1_2]
test('Superposition quarter-state regression covers exact revision and rendered controls', () => {
  const q=hadamard([1,0])
  const amplitudes=q.flatMap(a=>q.map(b=>a*b))
  assert.equal(amplitudes.length,4)
  for(const amplitude of amplitudes)assert(Math.abs(amplitude**2-0.25)<1e-12)
  for(let state=0;state<4;state++){
    const input=fixture()
    const exact=Boolean(state&2),visible=Boolean(state&1)
    if(!exact)input.release.body.commitSha=OLD
    if(!visible)input.browser='failed'
    const result=assessRelease(input)
    assert.equal(result.status,exact&&visible?'GREEN':'BLOCKED',String(state))
    assert.equal(result.revision_ok,exact);assert.equal(result.street_ok,visible)
  }
})
test('exhaustive five-gate regression blocks all 31 independent or combined failures', () => {
  const failures=[
    [i=>{i.root.code='500'},'APP_SHELL_NOT_CONFIRMED'],
    [i=>{i.browser='failed'},'RENDERED_CONTROLS_NOT_CONFIRMED'],
    [i=>{i.health.body.ok=false},'HOLOGPT_HEALTH_FAILED'],
    [i=>{i.selftest.body.degraded=true},'HOLOGPT_SELFTEST_FAILED'],
    [i=>{i.release.body.commitSha=OLD},'STALE_PRODUCTION_REVISION'],
  ]
  for(let mask=0;mask<32;mask++){
    const input=fixture(),reasons=[]
    for(let n=0;n<failures.length;n++)if(mask&(1<<n)){failures[n][0](input);reasons.push(failures[n][1])}
    const result=assessRelease(input)
    assert.equal(result.status,mask?'BLOCKED':'GREEN')
    assert.equal(result.error,reasons.join(',')||'none')
  }
})
