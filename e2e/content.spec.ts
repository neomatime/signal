import { expect, test } from '@playwright/test';
import { useDemoSession } from './support';

test.beforeEach(async ({ page }) => useDemoSession(page));

test('create a draft, validate, and find it in the library', async ({ page }) => {
  await page.goto('/content-studio');
  await page.getByRole('link', { name: 'New Content' }).or(page.getByRole('button', { name: 'New Content' })).first().click();
  await expect(page).toHaveURL(/content-studio\/new/);

  await page.getByRole('button', { name: 'Save draft' }).first().click();
  await expect(page.getByRole('alert').first()).toBeVisible();

  const title = `E2E draft ${Date.now()}`;
  await page.getByLabel('Title').fill(title);
  await page.locator('#body').fill('Meet the team behind our newest workshop.');
  await page.getByRole('button', { name: 'Save draft' }).first().click();
  await expect(page.getByText('Draft created').first()).toBeVisible();

  await page.goto('/content-studio');
  await page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first().fill(title);
  await expect(page.getByText(title).first()).toBeVisible();
});

test('sensitive wording is auto-flagged for mandatory approval', async ({ page }) => {
  await page.goto('/content-studio/new');
  await page.getByLabel('Title').fill('Quarterly update');
  await page.locator('#body').fill('Our interim results show record revenue.');
  await expect(page.getByText(/Auto-detected/).first()).toBeVisible();
});
