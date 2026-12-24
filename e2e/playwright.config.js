const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  // One set of shots for each system: the tests load their own font and pictures.
  snapshotPathTemplate: '{testDir}/shots/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' } },
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1920, height: 1080 },
    trace: 'retain-on-failure',
    // A machine with its own Chromium names it here, and Playwright then downloads none.
    // Chromium hints fonts as the machine does, which moves text by a pixel or two: here never.
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined,
      args: ['--font-render-hinting=none'],
    },
  },
  projects: [{ name: 'chromium' }],
});
