import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Locator, type Page } from '@playwright/test';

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

/** Viewport width in CSS px. */
export const viewportWidth = (page: Page) => page.viewportSize()?.width ?? 0;

/** Below 1024 px the section list is a sheet opened from the top bar (plan §6.3). */
export const isNarrow = (page: Page) => viewportWidth(page) < 1024;

/** A wizard part's progress (0–100) from the section navigation, e.g. "About you". */
export async function partProgress(
  page: Page,
  part: string,
  partIndex: number,
): Promise<string | null> {
  const narrow = isNarrow(page);
  if (narrow)
    await page.getByRole('button', { name: new RegExp(`Part ${partIndex} of 5`) }).click();
  const nav = narrow
    ? page.getByRole('dialog', { name: 'Sections' })
    : page.getByRole('navigation', { name: 'Sections' });
  const value = await nav
    .getByRole('progressbar', { name: new RegExp(part) })
    .getAttribute('aria-valuenow');
  if (narrow) await page.keyboard.press('Escape');
  return value;
}

/**
 * Opens the form preview the way each screen size shows it (plan §6.3): a tab on phones, a
 * slide-over from 640 to 1279 px, a side panel from 1280 px. Returns the preview's page element.
 */
export async function openPreview(page: Page): Promise<Locator> {
  const w = viewportWidth(page);
  if (w < 640) await page.getByRole('tab', { name: 'Preview' }).click();
  else if (w < 1280) await page.getByRole('button', { name: 'Preview' }).first().click();
  const preview = page.getByTestId('preview-page').filter({ visible: true });
  await expect(preview).toBeVisible();
  return preview;
}

export async function closePreview(page: Page) {
  const w = viewportWidth(page);
  if (w < 640) await page.getByRole('tab', { name: 'Form' }).click();
  else if (w < 1280) await page.keyboard.press('Escape');
}

/** Editor URL of a document at a step, e.g. /pds/d/<id>/personal. */
export const editorUrl = (step: string) => new RegExp(`/pds/d/[0-9a-f-]+/${step}$`);

/** From the documents page, start a new PDS (Revised 2026) and wait for the editor. */
export async function startBlankPds(page: Page) {
  await page.goto('/pds');
  await page.getByRole('button', { name: 'New PDS' }).click();
  await expect(page).toHaveURL(editorUrl('personal'));
}

/** Start a new PDS and go to the given wizard step by pressing "Save & continue". */
export async function startAt(page: Page, stepsForward = 0) {
  await startBlankPds(page);
  for (let i = 0; i < stepsForward; i++)
    await page.getByRole('button', { name: 'Save & continue' }).click();
}

/** Switch the PDS version from the editor header (the overflow menu below 768 px). */
export async function switchVersion(page: Page, version: RegExp) {
  if (viewportWidth(page) < 768) await page.getByRole('button', { name: 'Menu' }).click();
  else await page.getByRole('button', { name: /^Version/ }).click();
  await page.getByRole('menuitemradio', { name: version }).click();
}

/**
 * Remove the File System Access API and Web Share, so saving and opening go through the universal
 * download/upload path on every screen size.
 */
export async function disableNativeFilePickers(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    delete w.showSaveFilePicker;
    delete w.showOpenFilePicker;
    Object.defineProperty(navigator, 'canShare', { value: undefined });
  });
}
