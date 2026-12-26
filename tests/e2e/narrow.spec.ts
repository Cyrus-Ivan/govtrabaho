import type { Page } from '@playwright/test';
import { expectNoHorizontalScroll, startBlankPds, test, viewportWidth } from './fixtures';

const STEPS = [
  'personal',
  'family',
  'education',
  'eligibility',
  'work',
  'voluntary',
  'learning',
  'other',
  'questions',
  'references',
  'signature',
  'wes',
  'review',
];

async function checkEverySection(page: Page, textSize?: string) {
  const base = page.url().replace(/[^/]+$/, '');
  for (const step of STEPS)
    await test.step(step, async () => {
      await page.goto(base + step);
      await page.getByRole('heading', { level: 1 }).waitFor();
      const add = page.getByRole('button', { name: /^(Add|Magdagdag)/ });
      if (await add.count()) await add.first().click();
      if (textSize) await page.addStyleTag({ content: `html { font-size: ${textSize} }` });
      await expectNoHorizontalScroll(page);
    });
}

for (const language of ['English', 'Filipino'])
  test(`no section scrolls sideways in ${language}, at normal and doubled text size`, async ({
    page,
  }) => {
    test.skip(viewportWidth(page) >= 640, 'Phones only: wider screens have room to spare');
    test.slow();
    await startBlankPds(page);
    if (language === 'Filipino') {
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('menuitemradio', { name: 'Settings', exact: true }).click();
      await page.getByRole('menuitemradio', { name: 'Filipino' }).click();
      await page.keyboard.press('Escape');
    }
    await checkEverySection(page);
    await checkEverySection(page, '200%');
  });
