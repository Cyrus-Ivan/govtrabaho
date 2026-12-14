import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

export const ANALYTICS_HOST = 'https://static.cloudflareinsights.com/';

/**
 * Every test stubs the Cloudflare Web Analytics beacon, so test runs never reach Cloudflare and never
 * count as visits. Tests can still assert that the beacon was requested.
 */
export const test = base.extend<{ analyticsRequests: string[] }>({
  analyticsRequests: async ({ context }, provide) => {
    const requests: string[] = [];
    await context.route(`${ANALYTICS_HOST}**`, (route) => {
      requests.push(route.request().url());
      return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
    });
    await context.route('https://cloudflareinsights.com/**', (route) => route.abort());
    await provide(requests);
  },
  page: async ({ page, analyticsRequests: _ }, provide) => {
    await provide(page);
  },
});

export { expect };

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

export async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    serious,
    JSON.stringify(
      serious.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      null,
      2,
    ),
  ).toEqual([]);
}
