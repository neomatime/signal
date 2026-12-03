import { expect, test } from '@playwright/test';
import { useDemoSession } from './support';

test.beforeEach(async ({ page }) => useDemoSession(page));

test('primary navigation order and account menu', async ({ page }) => {
  await page.goto('/overview');
  const nav = page.getByRole('navigation', { name: 'Primary' }).first();
  await expect(nav.getByRole('link')).toHaveText(['Overview', 'Content Studio', 'Calendar', 'AI Agent', 'Campaigns', 'Analytics', 'Integrations']);
  await expect(nav.getByRole('link', { name: 'Settings' })).toHaveCount(0);

  await page.getByRole('button', { name: /Account menu/ }).click();
  await expect(page.getByRole('menuitem', { name: 'Profile' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Settings' })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Profile' }).click();
  await expect(page.getByRole('heading', { name: 'Profile', level: 1 })).toBeVisible();
});

test('theme toggle switches between light and dark', async ({ page }) => {
  await page.goto('/overview');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
