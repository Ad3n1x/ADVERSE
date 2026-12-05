import { test, expect } from '@playwright/test';

test('public landing leads with passive digital risk and states its evidence boundaries', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /understand your public footprint/i })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/assessments are in the private workspace/i)).toBeVisible();
  await expect(page.getByText(/passive.*evidence-led.*human-reviewed/i)).toBeVisible();
  await expect(page.getByRole('region', { name: /interactive adverse digital-risk model/i })).toBeVisible();
  await expect(page.getByText(/not a live scan/i)).toBeVisible();
  await expect(page.getByRole('heading', { name: /know what was—and wasn’t—checked/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /useful signals\. no false certainty/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /from domain to defensible next step/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /a workspace for the questions that come next/i })).toBeVisible();
  await expect(page.locator('.landing-access-tag')).toHaveCount(6);
  await expect(page.locator('.landing-hero .landing-primary')).toHaveText(/start a domain assessment/i);
  await expect(page.getByRole('combobox', { name: 'Search anything online' })).toHaveCount(0);
});

test('3D exposure model has an accessible interactive node list', async ({ page }) => {
  await page.goto('/');
  const model = page.locator('.digital-risk-scene-shell');
  await expect(model.getByRole('region', { name: /interactive 3d model/i })).toBeVisible();
  await model.getByText('Explore the model as an accessible list').click();
  await model.getByRole('button', { name: /public DNS/i }).click();
  await expect(model.locator('.digital-risk-scene-inspector')).toContainText('Public DNS');
  await expect(model.locator('.digital-risk-scene-inspector')).toContainText(/record types remain visible/i);
});

test('sign-in opens the secure workspace authentication screen', async ({ page }) => {
  await page.goto('/');
  await page.locator('.landing-nav-login').click();
  await expect(page.getByRole('heading', { name: 'Welcome back to ADVERSE.' })).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.locator('button.auth-submit')).toHaveText(/Sign in/);
});

test('create workspace opens account registration', async ({ page }) => {
  await page.goto('/');
  await page.locator('.landing-hero .landing-primary').click();
  await expect(page.getByRole('heading', { name: 'Create your ADVERSE account.' })).toBeVisible();
  await expect(page.getByLabel('Display name')).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
});


test('experience route keeps anonymous visitors on the public landing page', async ({ page }) => {
  await page.goto('/experience');
  await expect(page.getByRole('heading', { name: /understand your public footprint/i })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/preparing your intelligence workspace/i)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /stop searching for pages/i })).toHaveCount(0);
});
