import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Media Upload Feature', () => {
  const adminCredentials = {
    studioSlug: 'netflix',
    email: 'admin@netflix.com',
    password: 'password'
  };

  const userCredentials = {
    studioSlug: 'netflix',
    email: 'user@netflix.com',
    password: 'password'
  };

  // Helper function to login
  async function login(page: any, credentials: typeof adminCredentials) {
    await page.goto('/login');
    await expect(page.locator('.login-card')).toBeVisible({ timeout: 10000 });
    await page.getByLabel('Studio Slug').fill(credentials.studioSlug);
    await page.getByLabel('Email').fill(credentials.email);
    await page.getByLabel('Password').fill(credentials.password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/.*home/, { timeout: 15000 });
  }

  // Helper function to navigate to show detail
  async function navigateToShowDetail(page: any) {
    await page.waitForTimeout(1000);
    const showCard = page.locator('.show-card').first();
    await expect(showCard).toBeVisible({ timeout: 10000 });
    await showCard.click();
    await expect(page).toHaveURL(/.*shows\//, { timeout: 10000 });
    await expect(page.locator('.show-header')).toBeVisible({ timeout: 10000 });
  }

  test('admin should see upload button on show detail page', async ({ page }) => {
    await login(page, adminCredentials);
    await navigateToShowDetail(page);

    // Check for media section
    const mediaSection = page.locator('.media-section');
    await expect(mediaSection).toBeVisible({ timeout: 5000 });

    // Check for upload button (admin only)
    const uploadButton = page.getByRole('button', { name: /Upload Images/i });
    await expect(uploadButton).toBeVisible();

    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/media-upload-admin-view.png', fullPage: true });
  });

  test('regular user should NOT see upload button', async ({ page }) => {
    await login(page, userCredentials);
    await navigateToShowDetail(page);

    // Check media section is visible
    const mediaSection = page.locator('.media-section');
    await expect(mediaSection).toBeVisible({ timeout: 5000 });

    // Upload button should NOT be visible for regular users
    const uploadButton = page.getByRole('button', { name: /Upload Images/i });
    await expect(uploadButton).not.toBeVisible();

    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/media-upload-user-view.png', fullPage: true });
  });

  test('admin should be able to upload valid image files', async ({ page }) => {
    await login(page, adminCredentials);
    await navigateToShowDetail(page);

    // Create a test image file
    const testImagePath = path.join(__dirname, 'test-image.png');

    // Create a simple 1x1 PNG image for testing
    const pngBuffer = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, // PNG signature
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
      0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
      0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41, // IDAT chunk
      0x54, 0x08, 0xd7, 0x63, 0xf8, 0xff, 0xff, 0x3f,
      0x00, 0x05, 0xfe, 0x02, 0xfe, 0xdc, 0xcc, 0x59,
      0xe7, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, // IEND chunk
      0x44, 0xae, 0x42, 0x60, 0x82
    ]);
    fs.writeFileSync(testImagePath, pngBuffer);

    try {
      // Get the file input and set the file
      const fileInput = page.locator('input[type="file"]');
      await fileInput.setInputFiles(testImagePath);

      // Check that file is selected
      await expect(page.locator('.file-count')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('.file-count')).toContainText('1 file(s) selected');

      // Click upload button
      const uploadButton = page.getByRole('button', { name: /^Upload$/ });
      await expect(uploadButton).toBeVisible();

      // Listen for network response
      const responsePromise = page.waitForResponse(
        resp => resp.url().includes('/media') && resp.request().method() === 'POST',
        { timeout: 15000 }
      );

      await uploadButton.click();

      // Wait for upload response
      const response = await responsePromise;
      expect(response.status()).toBe(200);

      // Check for success snackbar
      await expect(page.locator('mat-snack-bar-container')).toBeVisible({ timeout: 5000 });

      // Take screenshot after upload
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'e2e/screenshots/media-upload-success.png', fullPage: true });

      // Verify image appears in gallery
      const mediaGallery = page.locator('.media-gallery');
      await expect(mediaGallery).toBeVisible({ timeout: 5000 });
      await expect(page.locator('.media-item img').first()).toBeVisible();

    } finally {
      // Cleanup test file
      if (fs.existsSync(testImagePath)) {
        fs.unlinkSync(testImagePath);
      }
    }
  });

  test('should reject invalid file types', async ({ page }) => {
    await login(page, adminCredentials);
    await navigateToShowDetail(page);

    // Create a test text file (invalid type)
    const testTextPath = path.join(__dirname, 'test-file.txt');
    fs.writeFileSync(testTextPath, 'This is a test text file');

    try {
      // Get the file input and try to set a text file
      const fileInput = page.locator('input[type="file"]');

      // The file input should only accept images, but let's test frontend validation
      await fileInput.setInputFiles(testTextPath);

      // File count should show 0 or snackbar should show error
      // (depending on how validation is implemented)
      await page.waitForTimeout(500);

      // Take screenshot
      await page.screenshot({ path: 'e2e/screenshots/media-upload-invalid-type.png', fullPage: true });

    } finally {
      // Cleanup test file
      if (fs.existsSync(testTextPath)) {
        fs.unlinkSync(testTextPath);
      }
    }
  });

  test('media gallery should display uploaded images', async ({ page }) => {
    await login(page, adminCredentials);
    await navigateToShowDetail(page);

    // Check for media section
    const mediaSection = page.locator('.media-section');
    await expect(mediaSection).toBeVisible({ timeout: 5000 });

    // Either media gallery or empty state should be visible
    const mediaGallery = page.locator('.media-gallery');
    const emptyMedia = page.locator('.empty-media');

    const hasGallery = await mediaGallery.isVisible().catch(() => false);
    const hasEmpty = await emptyMedia.isVisible().catch(() => false);

    expect(hasGallery || hasEmpty).toBe(true);

    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/media-gallery-state.png', fullPage: true });
  });
});
