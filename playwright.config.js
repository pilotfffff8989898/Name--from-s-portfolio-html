// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * The site is a single self-unpacking index.html bundle served as static
 * files, so the test just needs a plain static server on the repo root.
 * We reuse python3's http.server (already present in CI images) to avoid
 * pulling in an extra static-server dependency.
 */
const PORT = 4173;

module.exports = defineConfig({
  testDir: './tests',
  // The bundle base64-decodes + gunzips ~17MB of assets in the browser on
  // load, so give each test a generous ceiling.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Allow pointing at a preinstalled Chromium (e.g. sandboxed CI images
        // that ship their own browser). Unset in normal CI, where
        // `playwright install chromium` provides the matching build.
        ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
          ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } }
          : {}),
      },
    },
  ],
  webServer: {
    command: `python3 -m http.server ${PORT}`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
