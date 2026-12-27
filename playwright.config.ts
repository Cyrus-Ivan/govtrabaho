import { defineConfig, devices } from '@playwright/test';

/** Device matrix from the plan (§6.3): phones, tablets, laptops and desktops. */
const viewports = [
  { name: 'android-360', viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true },
  { name: 'iphone-390', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: 'tablet-768', viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true },
  { name: 'tablet-1024', viewport: { width: 1024, height: 768 }, hasTouch: true },
  { name: 'laptop-1366', viewport: { width: 1366, height: 768 } },
  { name: 'desktop-1920', viewport: { width: 1920, height: 1080 } },
] as const;

/** Safari's and Firefox's engines, run on their own with `npm run test:e2e:engines`. */
const engines = [
  { name: 'iphone-safari', use: { ...devices['iPhone 13'] } },
  { name: 'desktop-firefox', use: { ...devices['Desktop Firefox'] } },
];

/** Set PLAYWRIGHT_BASE_URL to test a deployed site (production or a preview) instead of a local build. */
const remoteBaseURL = process.env.PLAYWRIGHT_BASE_URL;
/** Local server port; set PLAYWRIGHT_PORT to run several checkouts (worktrees) at once. */
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4173);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: remoteBaseURL ?? `http://localhost:${port}`, trace: 'on-first-retry' },
  projects: process.env.E2E_ENGINES
    ? engines
    : viewports.map((v) => ({
        name: v.name,
        use: { ...devices['Desktop Chrome'], ...v },
      })),
  webServer: remoteBaseURL
    ? undefined
    : {
        command: `npm run build && npm run preview -- --port ${port} --strictPort`,
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
