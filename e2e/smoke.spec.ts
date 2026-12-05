import { test, expect } from '@playwright/test';

test('public landing explains ADVERSE public-source research and responsible-use limits', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /start with a lead/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /follow the evidence/i })).toBeVisible();
  await expect(page.getByLabel('Search public information')).toBeInViewport();
  await expect(page.getByText(/personal data can remain protected when publicly available/i)).toBeVisible();
  await expect(page.getByText(/does not identify people from faces/i)).toBeVisible();
  await expect(page.locator('.landing-nav-login')).toBeVisible();
  await expect(page.locator('.safety-domain-actions .landing-primary')).toBeVisible();
});

test('public people search works before account creation and displays source-linked results', async ({ page }) => {
  await page.route('**/api/v1/public-search/media?*', async route => {
    const url = new URL(route.request().url());
    expect(url.searchParams.get('type')).toBe('people');
    expect(url.searchParams.get('q')).toBe('Ada Lovelace public biography');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: [{ title: 'Ada Lovelace - public biography', url: 'https://example.org/ada-lovelace', excerpt: 'A source-linked public biography.', publisher: 'Example Archive', provider: 'Public index' }],
        meta: { resultCount: 1, notice: 'People results are public-index matches, not proof of identity.' },
      }),
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'People' }).click();
  await page.getByLabel('Search public information').fill('Ada Lovelace public biography');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Public people and profile matches' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ada Lovelace - public biography' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Inspect original' })).toHaveAttribute('href', 'https://example.org/ada-lovelace');
  await expect(page.getByText(/not proof of identity/i)).toBeVisible();
});

test('sign-in opens the secure workspace authentication screen', async ({ page }) => {
  await page.goto('/');
  await page.locator('.landing-nav-login').click();
  await expect(page.getByRole('heading', { name: 'Welcome back to ADVERSE.' })).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.locator('button.auth-submit')).toHaveText(/Sign in/);
});

test('public research workspace registration is available', async ({ page }) => {
  await page.goto('/');
  await page.locator('.safety-domain-actions .landing-primary').click();
  await expect(page.getByRole('heading', { name: 'Create your ADVERSE account.' })).toBeVisible();
  await expect(page.getByLabel('Display name')).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
});
