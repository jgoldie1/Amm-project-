import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Explicitly registered, read-only browser interactions. Never click arbitrary
// payment, admin, destructive or external controls by discovery.
type Control = { id: string; route: string; testId: string; expectedTestId: string };
const registryPath = process.env.VQUANTUM_CONTROL_REGISTRY;
const controls: Control[] = registryPath ? JSON.parse(readFileSync(registryPath, 'utf8')) : [];
test('Super VQuantum registered control inventory is complete', async () => {
  expect(Array.isArray(controls)).toBe(true);
  expect(controls.length, 'Register at least 1000 distinct approved controls before claiming full coverage').toBeGreaterThanOrEqual(1000);
  expect(new Set(controls.map(c => c.id)).size).toBe(controls.length);
  expect(new Set(controls.map(c => JSON.stringify([c.route,c.testId]))).size).toBe(controls.length);
});
for (const control of controls) {
  test('Super VQuantum control: ' + control.id, async ({ page, baseURL }, info) => {
    expect(baseURL, 'Use local isolated test server only').toMatch(/^http:\/\/(127\.0\.0\.1|localhost):4173\/?$/);
    expect(control.route).toMatch(/^\/(?!\/)[^\\]*$/);
    const target = new URL(control.route, baseURL);
    expect(target.origin).toBe(new URL(baseURL!).origin);
    await page.goto(target.href);
    const button = page.getByTestId(control.testId);
    const outcome = page.getByTestId(control.expectedTestId);
    await expect(button).toHaveCount(1);
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
    await expect(outcome).not.toBeVisible();
    await button.click({ timeout: 5000 });
    await expect(outcome).toBeVisible();
    // Synthetic test account only. Avoid customer records and financial secrets.
    await info.attach('verified-control', { body: await outcome.screenshot(), contentType: 'image/png' });
  });
}
