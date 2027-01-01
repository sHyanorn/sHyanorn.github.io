import { defineConfig, devices } from '@playwright/test'
import { BASE, PORT } from './tests/e2e/site'

/** What a run on GitHub's machine leaves, as few have these engines at hand. */
const evidence = { screenshot: 'on', trace: 'retain-on-failure' } as const

export default defineConfig({
  testDir: 'tests/e2e',
  globalSetup: './tests/e2e/setup.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    // The live parts alone, in the engines of Firefox and Safari (D008).
    {
      name: 'firefox',
      testMatch: 'engines.spec.ts',
      use: {
        ...devices['Desktop Firefox'],
        ...evidence,
        // Without a GPU, Firefox gives no WebGL2 unless told to, and on Linux
        // only with a display: `xvfb-run` lends one.
        launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } },
      },
    },
    {
      name: 'webkit',
      testMatch: 'engines.spec.ts',
      use: { ...devices['Desktop Safari'], ...evidence },
    },
  ],
  webServer: {
    // --ignore-lock keeps the server in the foreground, where Playwright needs it.
    command: `npm run preview -- --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}${BASE}`,
    reuseExistingServer: !process.env.CI,
  },
})
