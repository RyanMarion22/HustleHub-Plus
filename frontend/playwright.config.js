import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.js',

  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: Boolean(process.env.CI),

  timeout: 60_000,

  expect: {
    timeout: 10_000
  },

  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  outputDir: 'test-results',

  use: {
    baseURL: 'https://localhost:5173',

    // Allow the development certificate in this local test browser.
    ignoreHTTPSErrors: true,

    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome']
      }
    }
  ]
});