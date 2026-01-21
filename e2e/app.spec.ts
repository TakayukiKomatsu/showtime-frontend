import { test, expect } from '@playwright/test';

test.describe('Showtime Frontend E2E Tests', () => {

  test('should display login page', async ({ page }) => {
    await page.goto('/login');

    // Wait for the login card to be visible
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });

    // Check for login form elements
    await expect(page.getByLabel('Studio Slug')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();

    // Check for logo
    await expect(page.locator('.logo')).toContainText('SHOWTIME');

    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/login-page.png', fullPage: true });
  });

  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/home');

    // Should redirect to login
    await expect(page).toHaveURL(/.*login/);

    await page.screenshot({ path: 'e2e/screenshots/redirect-to-login.png', fullPage: true });
  });

  test('login page has dark Netflix theme', async ({ page }) => {
    await page.goto('/login');

    // Wait for page to load
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });

    // Check background is dark
    const body = page.locator('body');
    const backgroundColor = await body.evaluate(el =>
      window.getComputedStyle(el).backgroundColor
    );

    // Netflix dark theme should have dark background
    expect(backgroundColor).toMatch(/rgb\((20|21|22|14), (20|21|22|14), (20|21|22|14)\)/);

    // Check logo has Netflix red color
    const logo = page.locator('.logo');
    const logoColor = await logo.evaluate(el =>
      window.getComputedStyle(el).color
    );

    // Should be Netflix red (#e50914)
    expect(logoColor).toMatch(/rgb\(229, 9, 20\)/);

    await page.screenshot({ path: 'e2e/screenshots/dark-theme.png', fullPage: true });
  });

  test('should show validation on empty login attempt', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });

    // Click sign in without filling form
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Form should still be visible (not submitted)
    await expect(page.locator('.login-card')).toBeVisible();

    await page.screenshot({ path: 'e2e/screenshots/login-validation.png', fullPage: true });
  });
});
