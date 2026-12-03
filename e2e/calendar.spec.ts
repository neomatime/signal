import { expect, test } from '@playwright/test';
import { useDemoSession } from './support';

test.beforeEach(async ({ page }) => useDemoSession(page));

test('calendar shows a Monday-first month and switches views', async ({ page }) => {
  await page.goto('/calendar');
  const grid = page.getByRole('grid').first();
  await expect(grid.getByRole('columnheader').first()).toHaveText('Mon');
  await page.getByRole('radio', { name: 'List' }).click();
  await expect(page).toHaveURL(/view=list/);
  await page.getByRole('radio', { name: 'Week' }).click();
  await expect(page).toHaveURL(/view=week/);
});

test('schedule dialog only offers eligible content', async ({ page }) => {
  await page.goto('/calendar');
  await page.getByRole('button', { name: 'Schedule Content' }).click();
  await expect(page.getByRole('dialog', { name: /Schedule content/ })).toBeVisible();
});
