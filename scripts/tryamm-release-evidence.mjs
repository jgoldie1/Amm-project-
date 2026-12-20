/**
 * Release evidence gate. A reachable shell is not an exact, verified release.
 * No dependencies, network requests, billing or automatic deployment.
 */
import { readFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SHA = /^[a-f0-9]{40}$/;
const is200 = (code) => code === '200' || code === 200;
const validSha = (value) => typeof value === 'string' && SHA.test(value);
const safeField = (value, fallback) =>
  typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:/@+-]{0,119}$/.test(value)
    ? value : fallback;
const jsonFile = (path) => {
  try {
    const value = JSON.parse(readFileSync(path, 'utf8'));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
};

export function assessRelease({ expectedSha, root, street, browser, health, selftest, release }) {
  const expected = validSha(expectedSha) ? expectedSha : 'unknown';
  const observed = validSha(release?.body?.commitSha) ? release.body.commitSha : 'unknown';
  const rootOk = is200(root?.code) && /<div\b[^>]*?\sid=["']root["']/i.test(root?.body ?? '');
  const streetOk = is200(street?.code) && browser === 'passed';
  const healthOk = is200(health?.code) && health?.body?.ok === true;
  const aiOk = is200(selftest?.code) && selftest?.body?.ok === true && selftest?.body?.degraded === false;
  const revisionOk = is200(release?.code) && release?.body?.ok === true &&
    expected !== 'unknown' && observed === expected &&
    release?.body?.environment === 'production' && release?.body?.branch === 'main';
  const reasons = [];
  if (!rootOk) reasons.push('APP_SHELL_NOT_CONFIRMED');
  if (!streetOk) reasons.push(!is200(street?.code) ? 'STREETVERSE_HTTP_FAILED' :
    browser === 'unavailable' ? 'BROWSER_UNAVAILABLE' : 'RENDERED_CONTROLS_NOT_CONFIRMED');
  if (!healthOk) reasons.push('HOLOGPT_HEALTH_FAILED');
  if (!aiOk) reasons.push('HOLOGPT_SELFTEST_FAILED');
  if (!revisionOk) reasons.push(expected === 'unknown' ? 'EXPECTED_SHA_INVALID' :
    !is200(release?.code) || release?.body?.ok !== true || observed === 'unknown' ? 'RELEASE_ENDPOINT_INVALID' :
    release.body.environment !== 'production' || release.body.branch !== 'main' ? 'RELEASE_ENVIRONMENT_MISMATCH' :
    'STALE_PRODUCTION_REVISION');
  return {
    status: reasons.length ? 'BLOCKED' : 'GREEN',
    root_ok: rootOk, street_ok: streetOk, health_ok: healthOk, ai_ok: aiOk,
    revision_ok: revisionOk, expected_sha: expected, observed_sha: observed,
    browser_status: ['passed', 'failed', 'unavailable'].includes(browser) ? browser : 'unavailable',
    provider: safeField(selftest?.body?.provider, 'unknown'),
    model: safeField(selftest?.body?.model, 'none'),
    // Classification only: never write provider-supplied raw errors to GitHub output.
    error: reasons.join(',') || 'none',
  };
}

export function outputLines(result) {
  return Object.entries(result).map(([key, value]) => `${key}=${value}`).join('\n') + '\n';
}

export function main(env = process.env) {
  let rootHtml = '';
  try { rootHtml = readFileSync(env.ROOT_PATH, 'utf8'); } catch {}
  const result = assessRelease({
    expectedSha: env.EXPECTED_RELEASE_SHA,
    root: { code: env.ROOT_CODE, body: rootHtml },
    street: { code: env.STREET_CODE }, browser: env.STREET_BROWSER_STATUS,
    health: { code: env.HEALTH_CODE, body: jsonFile(env.HEALTH_PATH) },
    selftest: { code: env.SELFTEST_CODE, body: jsonFile(env.SELFTEST_PATH) },
    release: { code: env.RELEASE_CODE, body: jsonFile(env.RELEASE_PATH) },
  });
  const output = outputLines(result);
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, output, 'utf8');
  process.stdout.write(output);
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
