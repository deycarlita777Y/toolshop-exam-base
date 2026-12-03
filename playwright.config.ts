import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Loads variables from .env (copy .env.example → .env)
dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * Exam base configuration.
 * You may adjust it (timeouts, reporters, projects…) if you justify it in SUBMISSION.md.
 * See https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  // The checkout flow chains many slow API calls (login, search, cart, address, payment, order),
  // so a whole test can take 30-60 s under load; the default 30 s test timeout is too tight.
  timeout: 90_000,
  // The Toolshop API is slow (adding to the cart takes ~5 s, login 6-17 s under parallel load), so the
  // default 5 s expect timeout is too tight. Auto-retrying assertions still return as soon as true.
  expect: { timeout: 30_000 },
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://practicesoftwaretesting.com',
    testIdAttribute: 'data-test', // Toolshop exposes data-test attributes
    trace: 'retain-on-failure', // retries are 0 locally, so on-first-retry never produced a trace
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Optional: BROWSER_CHANNEL=chrome uses the locally installed Chrome (e.g. when the
        // Chromium download is blocked by corporate TLS inspection). Default: bundled Chromium.
        channel: process.env.BROWSER_CHANNEL || undefined,
      },
    },
  ],
});
