import { test, expect } from '@playwright/test';

test.describe('Review Flow', () => {
  const testCredentials = {
    studioSlug: 'netflix',
    email: 'admin@netflix.com',
    password: 'password'
  };

  test('should submit a review successfully', async ({ page }) => {
    // 1. Login
    await page.goto('/login');
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });

    await page.getByLabel('Studio Slug').fill(testCredentials.studioSlug);
    await page.getByLabel('Email').fill(testCredentials.email);
    await page.getByLabel('Password').fill(testCredentials.password);
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/.*home/, { timeout: 15000 });

    // 2. Wait for shows to load and click on first show
    await page.waitForTimeout(2000);
    const showCard = page.locator('.show-card').first();
    await expect(showCard).toBeVisible({ timeout: 10000 });
    await showCard.click();

    // 3. Wait for show detail page
    await expect(page).toHaveURL(/.*shows\//, { timeout: 10000 });
    await expect(page.locator('.show-header')).toBeVisible({ timeout: 10000 });

    // 4. Find review form
    const reviewSection = page.locator('.reviews-section');
    await expect(reviewSection).toBeVisible();

    // 5. Select score (1-5 range)
    const scoreSelect = page.locator('mat-select').first();
    await scoreSelect.click();
    await page.waitForTimeout(500);

    // Select score 5 (Masterpiece)
    const option = page.locator('mat-option', { hasText: '5 - Masterpiece' });
    await expect(option).toBeVisible({ timeout: 5000 });
    await option.click();

    // 6. Fill review comment
    const textarea = page.locator('textarea');
    await textarea.fill('This is an amazing show! Highly recommended.');

    // 7. Take screenshot before submit
    await page.screenshot({ path: 'e2e/screenshots/review-before-submit.png', fullPage: true });

    // 8. Submit review
    const submitButton = page.getByRole('button', { name: 'Submit Review' });
    await expect(submitButton).toBeEnabled();

    // Listen for network response
    const responsePromise = page.waitForResponse(
      resp => resp.url().includes('/reviews') && resp.request().method() === 'POST',
      { timeout: 10000 }
    );

    await submitButton.click();

    // 9. Wait for API response (201 Created for new review, 409 if already exists)
    const response = await responsePromise;
    const status = response.status();

    // 201 = new review created, 409 = review already exists (which is fine)
    expect([200, 201, 409]).toContain(status);

    // 10. Verify snackbar appears (success or error message)
    await expect(page.locator('mat-snack-bar-container')).toBeVisible({ timeout: 5000 });

    // 11. Take screenshot after submit
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'e2e/screenshots/review-after-submit.png', fullPage: true });

    // 12. Verify review appears in list (either our new one or existing one)
    if (status === 201) {
      const reviewCard = page.locator('.review-card').first();
      await expect(reviewCard).toBeVisible({ timeout: 5000 });
      await expect(reviewCard).toContainText('This is an amazing show');
    }
  });

  test('score select should have options 1-5', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.getByLabel('Studio Slug').fill(testCredentials.studioSlug);
    await page.getByLabel('Email').fill(testCredentials.email);
    await page.getByLabel('Password').fill(testCredentials.password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/.*home/, { timeout: 15000 });

    // Navigate to show detail
    await page.waitForTimeout(2000);
    await page.locator('.show-card').first().click();
    await expect(page).toHaveURL(/.*shows\//, { timeout: 10000 });

    // Open score select
    const scoreSelect = page.locator('mat-select').first();
    await scoreSelect.click();
    await page.waitForTimeout(500);

    // Verify options are 5, 4, 3, 2, 1
    await expect(page.locator('mat-option', { hasText: '5 - Masterpiece' })).toBeVisible();
    await expect(page.locator('mat-option', { hasText: '4 - Great' })).toBeVisible();
    await expect(page.locator('mat-option', { hasText: '3 - Good' })).toBeVisible();
    await expect(page.locator('mat-option', { hasText: '2 - Fair' })).toBeVisible();
    await expect(page.locator('mat-option', { hasText: '1 - Poor' })).toBeVisible();

    // Take screenshot of score options
    await page.screenshot({ path: 'e2e/screenshots/score-options.png', fullPage: true });
  });
});
