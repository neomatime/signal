import { expect, test } from '@playwright/test';
import { useDemoSession } from './support';

test.beforeEach(async ({ page }) => useDemoSession(page));

// Channel preference selects must stay inside their card and show their full label.
for (const width of [1910, 1440, 1280, 1024, 375]) {
  test(`channel preference selects fit their card at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/settings');
    const selects = page.getByRole('combobox', { name: / (content type|default audience)$/ });
    await expect(selects.first()).toBeVisible();

    const problems = await selects.evaluateAll((els) =>
      els.flatMap((el) => {
        const name = el.getAttribute('aria-label');
        const card = el.closest('.card');
        if (!card) return [`${name}: no card`];
        const issues: string[] = [];
        const right = el.getBoundingClientRect().right;
        const edge = card.getBoundingClientRect().right;
        if (right > edge) issues.push(`${name} ends at ${Math.round(right)}px, card at ${Math.round(edge)}px`);
        const label = el.querySelector('span');
        if (label && label.scrollWidth > label.clientWidth) issues.push(`${name} label is truncated`);
        return issues;
      }),
    );
    expect(problems).toEqual([]);
  });
}
