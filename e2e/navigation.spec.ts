import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should load home/login page', async ({ page }) => {
    await page.goto('/');
    
    await expect(page).toHaveURL('/');
    await expect(page.locator('body')).toBeVisible();
  });

  test('should have proper page title', async ({ page }) => {
    await page.goto('/');
    
    await expect(page).toHaveTitle(/Kyro|CCTV|360/i);
  });

  test('should display login form on home page', async ({ page }) => {
    await page.goto('/');
    
    await expect(page.getByTestId('input-phone')).toBeVisible();
  });

  test('should show not found page for invalid routes', async ({ page }) => {
    await page.goto('/non-existent-page-12345');
    
    await expect(page.getByTestId('text-not-found').or(page.getByText(/not found/i))).toBeVisible();
  });
});
