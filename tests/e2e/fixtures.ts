import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Download, type Locator, type Page } from '@playwright/test';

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

/** The full-screen form preview, once open. */
export const previewDialog = (page: Page) => page.getByRole('dialog', { name: /Form preview/ });

/**
 * Opens the full-screen form with Export in the editor header (the same at every screen
 * size) and returns the given page of the form (1–4).
 */
export async function openPreview(page: Page, pageNumber = 1): Promise<Locator> {
  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  const preview = previewPage(page, pageNumber);
  // The form and its fonts are downloaded on first use, which takes a while on a slow connection.
  await expect(preview).toBeVisible({ timeout: 15_000 });
  return preview;
}

/** A page of the form in the open preview. */
export const previewPage = (page: Page, pageNumber: number) =>
  previewDialog(page).getByRole('img', { name: new RegExp(`^Page ${pageNumber} of`) });

export async function closePreview(page: Page) {
  await page.keyboard.press('Escape');
  await expect(previewDialog(page)).toHaveCount(0);
}

/** Editor URL of a document at a step, e.g. /pds/d/<id>/personal. */
export const editorUrl = (step: string) => new RegExp(`/pds/d/[0-9a-f-]+/${step}$`);

/** Press New PDS and choose a version of the form. */
export async function newPds(page: Page, version = /^Revised 2026/) {
  await page.getByRole('button', { name: 'New PDS' }).click();
  await page
    .getByRole('dialog', { name: 'Which form version do you need?' })
    .getByRole('button', { name: version })
    .click();
}

/** From the documents page, start a new PDS (Revised 2026) and wait for the editor. */
export async function startBlankPds(page: Page) {
  await page.goto('/pds');
  await newPds(page);
  await expect(page).toHaveURL(editorUrl('personal'));
}

/** Start a new PDS and go to the given wizard step by pressing "Save & continue". */
export async function startAt(page: Page, stepsForward = 0) {
  await startBlankPds(page);
  for (let i = 0; i < stepsForward; i++)
    await page.getByRole('button', { name: 'Save & continue' }).click();
}

/** Opens the editor's menu (☰) on one of its tabs (it opens on File). */
export async function openMenuTab(page: Page, tab: 'File' | 'Version' | 'Settings') {
  await page.getByRole('button', { name: 'Menu' }).click();
  const toggle = page.getByRole('menuitemradio', { name: tab, exact: true });
  if (tab !== 'File') await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
}

/** Switch the PDS version from the menu's Version tab. */
export async function switchVersion(page: Page, version: RegExp) {
  await openMenuTab(page, 'Version');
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

export const isIPhone = (page: Page) =>
  page.evaluate(() => /iPhone|iPad/.test(navigator.userAgent));

/** The dialog that hands over a finished file on iPhones and iPads. */
export const readyDialog = (page: Page) => page.getByRole('dialog', { name: 'Your file is ready' });

/** The main button of the backup dialog: iPhones make the file first and then hand it over. */
export const backUpButton = (dialog: Locator) =>
  dialog.getByRole('button', { name: /^(Download|Create) file$/ });

/** Press what makes a file and download it, with the extra tap iPhones need. */
export async function takeFile(page: Page, trigger: Locator): Promise<Download> {
  const download = page.waitForEvent('download');
  await trigger.click();
  if (await isIPhone(page)) {
    await readyDialog(page).getByRole('link', { name: 'Download file' }).click();
    await readyDialog(page).getByRole('button', { name: 'Done' }).click();
  }
  return download;
}
