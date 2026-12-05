import type { Page } from '@playwright/test';

/** Keep authenticated workspace flows deterministic; their feature APIs are stubbed by each test. */
export async function mockWorkspaceSession(page: Page) {
  let user: { id: string; email: string; displayName: string; role: string } | null = null;

  // Register the fallback first so the specific session and API stubs below take precedence.
  await page.route('**/api/v1/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: [] }) }));

  await page.route('**/api/v1/auth/me', async route => {
    const cookie = route.request().headers().cookie || '';
    if (!user && cookie.includes('adverse_session=e2e-session')) {
      user = { id: 'e2e-user', email: 'e2e@example.org', displayName: 'E2E User', role: 'user' };
    }
    if (!user) {
      await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' } }) });
      return;
    }
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: user }) });
  });

  await page.route('**/api/v1/auth/register', async route => {
    const body = route.request().postDataJSON();
    user = { id: 'e2e-user', email: body.email, displayName: body.displayName || 'E2E User', role: 'user' };
    await route.fulfill({ status: 201, headers: { 'Set-Cookie': 'adverse_session=e2e-session; Path=/; SameSite=Lax' }, contentType: 'application/json', body: JSON.stringify({ data: user }) });
  });

  await page.route('**/api/v1/auth/logout', async route => {
    user = null;
    await route.fulfill({ status: 204, headers: { 'Set-Cookie': 'adverse_session=; Path=/; Max-Age=0; SameSite=Lax' }, body: '' });
  });

  await page.route('**/api/v1/health', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: { status: 'ok' } }) }));
  await page.route('**/api/v1/investigations**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: [] }) }));
  await page.route('**/api/v1/experience/workspaces', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: [] }) }));
  await page.route('**/api/v1/experience/jobs', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { code: 'E2E_DIRECT_SEARCH', message: 'Use the direct-search test path.' } }) }));
}
