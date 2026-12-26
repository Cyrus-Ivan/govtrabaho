import { expect, startBlankPds, test } from './fixtures';

const saved = 'Saved in this browser';

test('two tabs on one document: the idle one follows, edits in both are never lost', async ({
  page,
  context,
}) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Santos');
  await expect(page.getByRole('status').first()).toContainText(saved);

  const other = await context.newPage();
  await other.goto(page.url());
  await expect(other.getByLabel('Surname')).toHaveValue('Santos');

  // The first tab has no edits of its own, so it shows what the other one saved.
  await other.getByLabel('Surname').fill('Reyes');
  await expect(page.getByLabel('Surname')).toHaveValue('Reyes');

  // Both type before either has saved: the second one to save is asked.
  await Promise.all([
    page.getByLabel('First name').first().fill('Maria'),
    other.getByLabel('First name').first().fill('Ana'),
  ]);
  const alert = (p: typeof page) => p.getByRole('alert').filter({ hasText: 'another tab' });
  await expect.poll(async () => (await alert(page).count()) + (await alert(other).count())).toBe(1);
  const asked = (await alert(page).count()) ? page : other;
  const mine = await asked.getByLabel('First name').first().inputValue();
  const before = asked.url();
  await asked.getByRole('button', { name: 'Keep mine as a separate document' }).click();
  await expect(asked).not.toHaveURL(before);
  await expect(alert(asked)).toHaveCount(0);
  await expect(asked.getByLabel('First name').first()).toHaveValue(mine);
});
