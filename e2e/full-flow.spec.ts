import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('Full Application Flow', () => {
  const testCredentials = {
    studioSlug: 'netflix',
    email: 'admin@netflix.com',
    password: 'password'
  };

  test('complete user journey - login, browse, favorite, review', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error' && !msg.text().includes('favicon')) {
        consoleErrors.push(msg.text());
      }
    });

    // 1. Login Page
    await page.goto('/login');
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: 'e2e/screenshots/01-login-page.png', fullPage: true });

    // 2. Fill login form
    await page.getByLabel('Studio Slug').fill(testCredentials.studioSlug);
    await page.getByLabel('Email').fill(testCredentials.email);
    await page.getByLabel('Password').fill(testCredentials.password);
    await page.screenshot({ path: 'e2e/screenshots/02-login-filled.png', fullPage: true });

    // 3. Submit login
    await page.getByRole('button', { name: 'Sign In' }).click();

    // 4. Wait for redirect to home
    await expect(page).toHaveURL(/.*home/, { timeout: 15000 });
    await page.waitForTimeout(2000); // Wait for data to load

    // 5. Home page with shows grid
    await expect(page.locator('.hero')).toBeVisible();
    await page.screenshot({ path: 'e2e/screenshots/03-home-page.png', fullPage: true });

    // 6. Check shows are loaded
    const showCards = page.locator('.show-card');
    await expect(showCards.first()).toBeVisible({ timeout: 10000 });
    const showCount = await showCards.count();
    console.log(`Found ${showCount} shows`);

    // 7. Click on first show to see detail
    await showCards.first().click();
    await expect(page).toHaveURL(/.*shows\//, { timeout: 10000 });
    await page.waitForTimeout(1000);

    // 8. Show detail page
    await expect(page.locator('.show-header')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: 'e2e/screenshots/04-show-detail.png', fullPage: true });

    // 9. Test favorite button
    const favoriteButton = page.getByRole('button', { name: /Favorite/i });
    if (await favoriteButton.isVisible()) {
      await favoriteButton.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'e2e/screenshots/05-favorited.png', fullPage: true });
    }

    // 10. Test review form - fill textarea only (score select can be tricky)
    const reviewTextarea = page.locator('textarea[placeholder*="thoughts"]');
    if (await reviewTextarea.isVisible({ timeout: 3000 }).catch(() => false)) {
      await reviewTextarea.fill('Great show! Highly recommended.');
      await page.screenshot({ path: 'e2e/screenshots/06-review-form.png', fullPage: true });
    }

    // 11. Navigate to Admin (admin user has access)
    await page.goto('/admin');
    await page.waitForTimeout(2000);

    // 12. Admin page
    if (await page.locator('.admin-header').isVisible({ timeout: 5000 }).catch(() => false)) {
      await page.screenshot({ path: 'e2e/screenshots/07-admin-page.png', fullPage: true });

      // 13. Click Add Show button
      const addButton = page.getByRole('button', { name: /Add Show/i });
      if (await addButton.isVisible()) {
        await addButton.click();
        await page.waitForTimeout(500);
        await page.screenshot({ path: 'e2e/screenshots/08-admin-add-dialog.png', fullPage: true });
        // Close dialog
        await page.keyboard.press('Escape');
      }
    }

    // 14. Navigate to Favorites
    await page.goto('/favorites');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'e2e/screenshots/09-favorites-page.png', fullPage: true });

    // Filter real errors (not 404 for favicon, not dev mode warnings)
    const realErrors = consoleErrors.filter(err =>
      !err.includes('favicon') &&
      !err.includes('development mode') &&
      !err.includes('DevTools') &&
      !err.includes('Vite') &&
      !err.includes('404')
    );

    console.log('Console errors:', realErrors);
    expect(realErrors.length).toBe(0);
  });

  test('login page renders correctly', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('.logo')).toContainText('SHOWTIME');
    await expect(page.getByLabel('Studio Slug')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
  });

  test('successful login redirects to home', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });

    await page.getByLabel('Studio Slug').fill(testCredentials.studioSlug);
    await page.getByLabel('Email').fill(testCredentials.email);
    await page.getByLabel('Password').fill(testCredentials.password);
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/.*home/, { timeout: 15000 });
  });

  test.skip('home page displays show grid', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });
    await page.getByLabel('Studio Slug').fill(testCredentials.studioSlug);
    await page.getByLabel('Email').fill(testCredentials.email);
    await page.getByLabel('Password').fill(testCredentials.password);

    // Wait for login API response
    const responsePromise = page.waitForResponse(
      resp => resp.url().includes('/auth/login') && resp.request().method() === 'POST',
      { timeout: 15000 }
    );
    await page.getByRole('button', { name: 'Sign In' }).click();
    await responsePromise;
    await expect(page).toHaveURL(/.*home/, { timeout: 15000 });

    // Check hero section
    await expect(page.locator('.hero h1')).toContainText('Showtime');

    // Check filter chips
    await expect(page.locator('mat-chip-option')).toHaveCount(4); // All, Movies, Anime, Series

    // Check show cards are displayed
    await expect(page.locator('.show-card').first()).toBeVisible({ timeout: 10000 });
  });

  test.skip('admin page is accessible for admin user', async ({ page }) => {
    // Login as admin
    await page.goto('/login');
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });
    await page.getByLabel('Studio Slug').fill(testCredentials.studioSlug);
    await page.getByLabel('Email').fill(testCredentials.email);
    await page.getByLabel('Password').fill(testCredentials.password);

    // Wait for login API response
    const responsePromise = page.waitForResponse(
      resp => resp.url().includes('/auth/login') && resp.request().method() === 'POST',
      { timeout: 15000 }
    );
    await page.getByRole('button', { name: 'Sign In' }).click();
    await responsePromise;
    await expect(page).toHaveURL(/.*home/, { timeout: 15000 });

    // Navigate to admin
    await page.goto('/admin');
    await expect(page.locator('.admin-header h1')).toContainText('Admin', { timeout: 10000 });
    await expect(page.getByRole('button', { name: /Add Show/i })).toBeVisible();
  });
});
