import { test, expect } from '@playwright/test';

test.describe('Console Error Check', () => {
  test('login page should have no console errors', async ({ page }) => {
    const consoleErrors: string[] = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('pageerror', error => {
      consoleErrors.push(error.message);
    });

    await page.goto('/login');
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });

    // Wait a bit for any async errors
    await page.waitForTimeout(2000);

    // Filter out expected Angular dev mode warnings
    const realErrors = consoleErrors.filter(err =>
      !err.includes('Angular is running in development mode') &&
      !err.includes('DevTools') &&
      !err.includes('Vite')
    );

    console.log('Console errors found:', realErrors);
    expect(realErrors).toHaveLength(0);
  });
});
