import { test, expect } from '@playwright/test';

test('public landing opens the no-account practical safety checkup', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /make your online work harder to disrupt/i })).toBeVisible();
  await page.getByRole('button', { name: /start the free checkup/i }).click();
  await expect(page.getByRole('heading', { name: 'A practical security checkup.' })).toBeInViewport();
  await expect(page.getByText(/no account needed\. your checklist progress stays in this browser/i)).toBeVisible();
});
