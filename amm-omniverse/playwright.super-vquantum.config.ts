import { defineConfig, devices } from '@playwright/test';

// Opt-in only: separate from the production release configuration.
if (process.env.VQUANTUM_SANDBOX_CONFIRMED !== '1' || !process.env.VQUANTUM_CONTROL_REGISTRY) {
  throw new Error('Requires a verified isolated synthetic test environment and an approved control registry. Never supply live credentials.');
}
export default defineConfig({
  testDir: './tests/super-vquantum',
  timeout: 45000,
  workers: 1,
  retries: 0,
  forbidOnly: true,
  reporter: [['list'], ['json', { outputFile: 'playwright-report/super-vquantum-controls.json' }]],
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } }
  ],
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 4173', url: 'http://127.0.0.1:4173', reuseExistingServer: false }
});
