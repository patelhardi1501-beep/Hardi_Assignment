import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import { appConfig } from './src/config/apps';

const app = process.env.APP ?? 'saucedemo';
const selectedApp = appConfig[app];
if (!selectedApp) {
  throw new Error(`Unknown APP "${app}". Choose one of: ${Object.keys(appConfig).join(', ')}`);
}

const isTodo = app === 'todomvc';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  outputDir: 'test-results',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: selectedApp.baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    {
      name: 'ui',
      testMatch: isTodo ? /todomvc\.spec\.ts/ : /sauce.*\.spec\.ts|triage.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        testIdAttribute: isTodo ? 'data-testid' : 'data-test'
      }
    },
    ...(isTodo
      ? []
      : [
          {
            name: 'api',
            testMatch: /booker.*\.spec\.ts/,
            use: { baseURL: process.env.BOOKER_BASE_URL ?? 'https://restful-booker.herokuapp.com' }
          }
        ])
  ]
});
