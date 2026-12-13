import { test as base } from '@playwright/test';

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

export { expect } from '@playwright/test';
