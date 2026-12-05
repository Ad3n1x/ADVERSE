import { test, expect } from '@playwright/test';
import { mockWorkspaceSession } from './mock-session';

test('public landing leads to the authenticated intent-first ADVERSE workspace', async ({ page }) => {
  const email = 'adverse-phase-three-' + Date.now() + '@example.org';
  await mockWorkspaceSession(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /make your online work harder to disrupt/i })).toBeVisible();
  await expect(page.locator('.safety-domain-actions .landing-primary')).toBeVisible();

  await test.step('register and verify the default authenticated experience', async () => {
    await page.locator('.safety-domain-actions .landing-primary').click();
    await expect(page.getByRole('heading', { name: 'Create your ADVERSE account.' })).toBeVisible();
    await page.getByLabel('Display name').fill('ADVERSE Phase Three Test');
    await page.getByLabel('Email address').fill(email);
    await page.getByLabel('Password').fill('adverse-phase-three-test-password-123');
    await page.locator('button.auth-submit').click();
    await expect(page).toHaveURL(/\/experience$/);
    await expect(page.getByRole('heading', { name: /protect your digital work/i })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByLabel('What do you want to accomplish?')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign out/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /legacy workspace/i })).toHaveCount(0);
  });

  await test.step('navigate to the classic research workspace', async () => {
    await page.goto('/classic');
    await expect(page).toHaveURL(/\/classic$/);
  });
  await test.step('show the classic workspace collection action', async () => {
    await expect(page.getByRole('button', { name: /new collection/i })).toBeVisible({ timeout: 8_000 });
  });

  // The full legacy workspace remains available for collection and geospatial workflows.
  // Return to the default intent-first workspace for the sign-out boundary check.
  await page.goto('/experience');
  await expect(page.getByRole('heading', { name: /protect your digital work/i })).toBeVisible();
  await page.getByRole('button', { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: /make your online work harder to disrupt/i })).toBeVisible();
});
