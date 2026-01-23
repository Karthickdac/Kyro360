import { test, expect } from '@playwright/test';

test.describe('Mobile Responsiveness @mobile', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('login page should be responsive on mobile', async ({ page }) => {
    await page.goto('/');
    
    await expect(page.locator('body')).toBeVisible();
    await expect(page.getByTestId('input-phone')).toBeVisible();
  });

  test('login form should fit within mobile viewport', async ({ page }) => {
    await page.goto('/');
    
    const phoneInput = page.getByTestId('input-phone');
    await expect(phoneInput).toBeVisible();
    
    const box = await phoneInput.boundingBox();
    const viewport = page.viewportSize();
    
    if (box && viewport) {
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    }
  });
});

test.describe('Desktop View', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('should load page on desktop', async ({ page }) => {
    await page.goto('/');
    
    await expect(page).toHaveURL('/');
    await expect(page.getByTestId('input-phone')).toBeVisible();
  });
});
