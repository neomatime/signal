import { expect, test } from '@playwright/test';
import { useDemoSession } from './support';

test.beforeEach(async ({ page }) => useDemoSession(page));

test('campaign form validates dates and creates a campaign', async ({ page }) => {
  await page.goto('/campaigns/new');
  const name = `E2E campaign ${Date.now()}`;
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Description').fill('A short end-to-end campaign.');
  await page.getByLabel('Objective').fill('Grow awareness');
  await page.getByLabel('Audience').fill('Engineers');
  await page.getByRole('textbox', { name: 'Start date' }).fill('2027-02-10');
  await page.getByRole('textbox', { name: 'End date' }).fill('2027-02-01');
  await page.getByRole('checkbox', { name: 'LinkedIn' }).check();
  await page.getByRole('button', { name: 'Create campaign' }).click();
  await expect(page.getByText(/end date/i).and(page.getByRole('alert')).first()).toBeVisible();

  await page.getByRole('textbox', { name: 'End date' }).fill('2027-03-01');
  await page.getByRole('button', { name: 'Create campaign' }).click();
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
});
