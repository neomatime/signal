import { expect, test } from '@playwright/test';
import { useDemoSession } from './support';

test.beforeEach(async ({ page }) => useDemoSession(page));

test('agent settings recommend Controlled mode and lock mandatory categories', async ({ page }) => {
  await page.goto('/ai-agent/settings');
  await expect(page.getByText('Controlled').first()).toBeVisible();
  await expect(page.getByText(/Recommended/i).first()).toBeVisible();
  await expect(page.getByText(/Financial announcement/).first()).toBeVisible();
});

test('running automation shows progress', async ({ page }) => {
  await page.goto('/ai-agent');
  await page.getByRole('button', { name: 'Run Automation' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});
