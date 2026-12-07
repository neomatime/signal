import { expect, test } from '@playwright/test';

test('landing → get started → sign in → overview → sign out', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Create, publish and\s*measure with intelligence/ })).toBeVisible();
  await expect(page.getByText('The marketing operating system').first()).toBeVisible();

  await page.getByRole('button', { name: 'Get Started' }).last().click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Sign in to Signal' })).toBeVisible();

  // Validation
  await page.getByRole('button', { name: /Sign in/i }).first().click();
  await expect(page.getByText('Enter your email address.')).toBeVisible();
  await expect(page.getByText('Enter your password.')).toBeVisible();
  await page.getByLabel('Email address').fill('not-an-email');
  await page.getByLabel('Password', { exact: true }).fill('x');
  await page.getByRole('button', { name: /Sign in/i }).first().click();
  await expect(page.getByText(/valid email address/)).toBeVisible();

  // Simulated failure
  await page.getByLabel('Email address').fill('avery@himark.demo');
  await page.getByLabel('Password', { exact: true }).fill('short');
  await page.getByRole('button', { name: /Sign in/i }).first().click();
  await expect(page.getByText(/email or password is incorrect/i)).toBeVisible();

  // Password visibility
  const password = page.getByLabel('Password', { exact: true });
  await expect(password).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Hide password' }).click();

  // Success
  await password.fill('demo-password');
  await page.getByRole('button', { name: /Sign in/i }).first().click();
  await expect(page).toHaveURL(/\/overview$/);
  await expect(page.getByRole('heading', { name: 'Overview', level: 1 })).toBeVisible();

  // The password is never persisted.
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  expect(stored).not.toContain('demo-password');

  // Sign out
  await page.getByRole('button', { name: /Account menu/ }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto('/overview');
  await expect(page).toHaveURL(/\/login$/);
});

test('simulated Microsoft sign-in opens the Overview', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Sign in with Microsoft' }).click();
  const dialog = page.getByRole('dialog', { name: 'Demonstration Microsoft sign-in' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /Continue as/ }).click();
  await expect(page).toHaveURL(/\/overview$/);
});

test('landing navigation menus open pages, and the demo request validates and confirms honestly', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('navigation', { name: 'Main' });
  await main.getByRole('button', { name: 'Product' }).click();
  await expect(page.getByRole('link', { name: /Content Studio/ }).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(main.getByRole('link', { name: /Content Studio/ })).toBeHidden();

  await main.getByRole('button', { name: 'Solutions' }).click();
  await main.getByRole('link', { name: /Corporate Communications/ }).click();
  await expect(page).toHaveURL(/\/solutions\/corporate-communications$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Every message');

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Pricing' }).click();
  await expect(page).toHaveURL(/\/pricing$/);

  await page.getByRole('banner').getByRole('button', { name: 'Get a Demo' }).click();
  const demo = page.getByRole('dialog', { name: 'Book a demo' });
  await demo.getByRole('button', { name: 'Request Demo' }).click();
  await expect(demo.getByText('Enter your full name.')).toBeVisible();
  await demo.getByLabel('Full name').fill('Sam Nkosi');
  await demo.getByLabel('Work email address').fill('sam@example.co.za');
  await demo.getByLabel('Organisation name').fill('Example Mining');
  await demo.getByRole('button', { name: 'Request Demo' }).click();
  await expect(page.getByText(/Simulated confirmation/).first()).toBeVisible();
  await expect(page.getByText(/Thanks, Sam/)).toBeVisible();
  await expect(page.getByText(/no request has been made/)).toBeVisible();
});

test('a product page leads to the sign-in and then the matching app area', async ({ page }) => {
  await page.goto('/product/analytics');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('main').getByRole('button', { name: 'Get Started' }).first().click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Email address').fill('avery@himark.demo');
  await page.getByLabel('Password', { exact: true }).fill('demo-password');
  await page.getByRole('button', { name: /Sign in/i }).first().click();
  await expect(page).toHaveURL(/\/overview$/);
});

test('the sign-in page has a way back to the landing page', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: /Create, publish and\s*measure with intelligence/ })).toBeVisible();
});
