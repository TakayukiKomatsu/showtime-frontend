import { test, expect } from '@playwright/test';

test('debug login flow', async ({ page }) => {
  const logs: string[] = [];
  const networkLogs: string[] = [];

  // Capture console
  page.on('console', msg => {
    logs.push(`${msg.type()}: ${msg.text()}`);
  });

  // Capture network
  page.on('response', response => {
    networkLogs.push(`${response.status()} ${response.url()}`);
  });

  page.on('requestfailed', request => {
    networkLogs.push(`FAILED: ${request.url()} - ${request.failure()?.errorText}`);
  });

  await page.goto('/login');
  await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });

  // Fill form
  await page.getByLabel('Studio Slug').fill('netflix');
  await page.getByLabel('Email').fill('admin@netflix.com');
  await page.getByLabel('Password').fill('password');

  // Click and wait for network
  await Promise.all([
    page.waitForResponse(resp => resp.url().includes('/api/') || resp.status() >= 400, { timeout: 10000 }).catch(() => null),
    page.getByRole('button', { name: 'Sign In' }).click()
  ]);

  // Wait a bit for any async operations
  await page.waitForTimeout(3000);

  console.log('=== Console Logs ===');
  logs.forEach(log => console.log(log));

  console.log('\n=== Network Logs ===');
  networkLogs.forEach(log => console.log(log));

  console.log('\n=== Current URL ===');
  console.log(page.url());

  // Take screenshot
  await page.screenshot({ path: 'e2e/screenshots/debug-login.png', fullPage: true });
});
