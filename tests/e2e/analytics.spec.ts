import { expect, test } from './fixtures';

const beacon = 'script[src="https://static.cloudflareinsights.com/beacon.min.js"]';

test('loads cookieless analytics for normal visitors', async ({ page, analyticsRequests }) => {
  await page.goto('/');
  await expect(page.locator(beacon)).toHaveCount(1);
  const config = JSON.parse((await page.locator(beacon).getAttribute('data-cf-beacon')) ?? '{}');
  expect(config.token).toMatch(/^[0-9a-f]{32}$/);
  expect(config.spa).toBe(true);
  await expect.poll(() => analyticsRequests.length).toBeGreaterThan(0);
  expect(await page.context().cookies()).toEqual([]);
});

for (const [name, init] of [
  [
    'Global Privacy Control',
    () => Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true }),
  ],
  ['Do Not Track', () => Object.defineProperty(navigator, 'doNotTrack', { get: () => '1' })],
] as const) {
  test(`does not load analytics when the browser sends ${name}`, async ({
    page,
    analyticsRequests,
  }) => {
    await page.addInitScript(init);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator(beacon)).toHaveCount(0);
    expect(analyticsRequests).toEqual([]);
  });
}
