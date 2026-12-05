import { test, expect } from '@playwright/test';

test('public landing leads with a practical, private-to-device digital safety checkup', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /make your online work harder to disrupt/i })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('heading', { name: 'A practical security checkup.' })).toBeVisible();
  await expect(page.getByText(/no account needed\. your checklist progress stays in this browser/i)).toBeVisible();
  await expect(page.getByRole('region', { name: /preview of the adverse scroll-driven 3d story/i })).toBeVisible();
  await expect(page.getByText(/the real interactive three\.js scene unfolds below as you scroll/i)).toBeVisible();
  await expect(page.locator('.safety-visual')).toBeVisible();
  await expect(page.getByRole('heading', { name: /want to understand what your public domain reveals/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /start the free checkup/i })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Search anything online' })).toHaveCount(0);
});

test('security starter kit progress stays in browser storage and is explicitly self-reported', async ({ page }) => {
  await page.goto('/');
  const firstAction = page.locator('.security-kit-item').first().locator('.security-kit-item-toggle');
  await expect(firstAction).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Mark done' }).first().click();
  await expect(page.getByRole('button', { name: 'Done' }).first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.security-kit-progress')).toContainText(/1\s*\/\s*5/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Done' }).first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/your own reminder—not a security test or certification/i)).toBeVisible();
  await page.getByRole('button', { name: /reset checklist/i }).click();
  await expect(page.getByRole('button', { name: 'Mark done' }).first()).toBeVisible();
});

test('security checkup remains usable when browser storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'setItem', { configurable: true, value() { throw new DOMException('Storage disabled', 'QuotaExceededError'); } });
    Object.defineProperty(Storage.prototype, 'getItem', { configurable: true, value() { throw new DOMException('Storage disabled', 'SecurityError'); } });
    Object.defineProperty(Storage.prototype, 'removeItem', { configurable: true, value() { throw new DOMException('Storage disabled', 'SecurityError'); } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Mark done' }).first().click();
  await expect(page.getByRole('button', { name: 'Done' }).first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'A practical security checkup.' })).toBeVisible();
});

test('scroll storytelling synchronizes the interactive 3D scene and accessible node list', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.locator('#risk-story-scope').scrollIntoViewIfNeeded();
  const model = page.locator('.digital-risk-scene-shell');
  await expect(model.getByRole('region', { name: /interactive 3d digital domain/i })).toBeVisible({ timeout: 20_000 });
  await expect(model.locator('.digital-risk-scene-inspector')).toContainText('Authorized domain');
  await page.locator('#risk-story-signals').scrollIntoViewIfNeeded();
  await expect(model.locator('.digital-risk-scene-inspector')).toContainText('Public DNS');
  await model.getByText('Explore the model as an accessible list').click();
  await model.getByRole('button', { name: /certificate records/i }).click();
  await expect(model.locator('.digital-risk-scene-inspector')).toContainText('Certificate records');
});

test('sign-in opens the secure workspace authentication screen', async ({ page }) => {
  await page.goto('/');
  await page.locator('.landing-nav-login').click();
  await expect(page.getByRole('heading', { name: 'Welcome back to ADVERSE.' })).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.locator('button.auth-submit')).toHaveText(/Sign in/);
});

test('website domain workspace opens account registration', async ({ page }) => {
  await page.goto('/');
  await page.locator('.safety-domain-actions .landing-primary').click();
  await expect(page.getByRole('heading', { name: 'Create your ADVERSE account.' })).toBeVisible();
  await expect(page.getByLabel('Display name')).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
});

test('experience route keeps anonymous visitors on the public safety landing page', async ({ page }) => {
  await page.goto('/experience');
  await expect(page.getByRole('heading', { name: /make your online work harder to disrupt/i })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/preparing your intelligence workspace/i)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /stop searching for pages/i })).toHaveCount(0);
});
