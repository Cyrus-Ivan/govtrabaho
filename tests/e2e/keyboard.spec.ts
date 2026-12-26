import { closePreview, expect, isNarrow, openPreview, startBlankPds, test } from './fixtures';

test('a new section starts at its heading', async ({ page }) => {
  await startBlankPds(page);
  await page.getByRole('button', { name: 'Save & continue' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Family background' })).toBeFocused();

  if (isNarrow(page)) await page.getByRole('button', { name: /Part 1 of 5/ }).click();
  await page.getByRole('link', { name: 'Personal information' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Personal information' })).toBeFocused();
});

test('closing a dialog goes back to the button that opened it', async ({ page }) => {
  await startBlankPds(page);
  const banner = page.getByRole('banner');
  await openPreview(page);
  await closePreview(page);
  await expect(banner.getByRole('button', { name: 'Export', exact: true })).toBeFocused();

  // From a menu, the item is gone by then: the menu's button gets the focus.
  await banner.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('menuitem', { name: 'Back up to a file…' }).click();
  await expect(page.getByRole('dialog', { name: 'Back up your PDS' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(banner.getByRole('button', { name: 'Menu' })).toBeFocused();
});

test('the focused field is never hidden behind the bars', async ({ page }) => {
  test.slow();
  await startBlankPds(page);
  await page.getByLabel('Surname').focus();
  const hidden: string[] = [];
  for (const key of [...Array(35).fill('Tab'), ...Array(35).fill('Shift+Tab')] as string[]) {
    await page.keyboard.press(key);
    const coveredField = () =>
      page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        if (!el.closest('main')) return null;
        const { left, top, width, height } = el.getBoundingClientRect();
        const x = left + Math.min(width / 2, 20);
        const at = (y: number) => {
          const hit = document.elementFromPoint(x, y);
          return !!hit?.closest('main');
        };
        // Firefox may leave a few pixels of the edge covered; the text has to be readable.
        return at(top + 10) && at(top + height - 10) ? null : (el.id || el.tagName) + ` ${top}`;
      });
    // Safari's engine scrolls to the field a moment after the key press.
    let covered = await coveredField();
    for (let tries = 0; covered && tries < 40; tries++) {
      await page.waitForTimeout(50);
      covered = await coveredField();
    }
    if (covered) hidden.push(covered);
  }
  expect(hidden).toEqual([]);
});
