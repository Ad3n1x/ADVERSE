import { test, expect } from '@playwright/test';
import { mockWorkspaceSession } from './mock-session';

test('people search returns public-index candidates with a clear identity warning', async ({ page }) => {
  await mockWorkspaceSession(page);
  await page.route('**/api/v1/public-search/media?*', async route => {
    const url = new URL(route.request().url());
    if (url.searchParams.get('type') !== 'people') {
      await route.fallback();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: [{
          title: 'Ada Lovelace — public biography',
          url: 'https://example.org/ada-lovelace',
          excerpt: 'A public biography page returned for the searched name.',
          publisher: 'Example Public Source',
          provider: 'Public web index',
          providers: ['Public web index'],
          sourceType: 'web',
          retrievedAt: new Date().toISOString(),
        }],
        meta: {
          query: 'Ada Lovelace',
          type: 'people',
          providers: ['Wikidata public knowledge graph', 'Available public web indexes'],
          failedProviders: [],
          resultCount: 1,
          notice: 'People results are public-index matches for the words you searched, not proof that a page belongs to a particular person.',
        },
      }),
    });
  });

  await page.goto('/');
  await page.locator('.safety-domain-actions .landing-primary').click();
  await page.getByLabel('Display name').fill('ADVERSE People Search Test');
  await page.getByLabel('Email address').fill('adverse-people-flow-' + Date.now() + '@example.org');
  await page.getByLabel('Password').fill('adverse-people-flow-test-password-123');
  await page.locator('button.auth-submit').click();
  await expect(page.locator('.search-engine-hero')).toBeVisible({ timeout: 30_000 });

  await page.getByRole('button', { name: /people/i }).click();
  await page.getByLabel('Search public information').fill('Ada Lovelace');
  await page.getByRole('button', { name: /search and research/i }).click();
  await expect(page.getByRole('heading', { name: /ada lovelace.*public biography/i })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/not proof that a page belongs to a particular person/i)).toBeVisible();
  await expect(page.getByText('https://example.org/ada-lovelace')).toBeVisible();
});
