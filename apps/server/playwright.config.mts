import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { defineConfig } from '@playwright/test';

/**
 * Playwright Configuration.
 *
 * Runs M1 browser tests sequentially across Chromium, Firefox, and WebKit
 * with fake camera media streams and controlled permissions.
 *
 * @since 1.0.0
 */
export default defineConfig({
  fullyParallel: false,
  outputDir: join(tmpdir(), 'clockatoo-playwright-results'),
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: {
          args: [
            '--use-fake-device-for-media-stream',
            '--use-fake-ui-for-media-stream',
          ],
        },
      },
    },
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        launchOptions: {
          firefoxUserPrefs: {
            'geo.enabled': true,
            'geo.prompt.testing': true,
            'geo.prompt.testing.allow': true,
            'media.navigator.permission.disabled': true,
            'media.navigator.streams.fake': true,
          },
        },
      },
    },
    {
      name: 'webkit',
      use: {
        browserName: 'webkit',
      },
    },
  ],
  reporter: 'list',
  retries: 0,
  testDir: './e2e',
  testMatch: '**/*.test.ts',
  timeout: 45000,
  workers: 1,
});
