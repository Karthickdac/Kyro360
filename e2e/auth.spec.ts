import { test, expect } from '@playwright/test';

test.describe('Authentication - Login Page', () => {
  test('should display login page with phone input', async ({ page }) => {
    await page.goto('/');
    
    await expect(page.getByTestId('input-phone')).toBeVisible();
    await expect(page.getByTestId('button-send-otp')).toBeVisible();
  });

  test('should enable send OTP button with valid 10-digit phone', async ({ page }) => {
    await page.goto('/');
    
    const phoneInput = page.getByTestId('input-phone');
    await phoneInput.fill('9876543210');
    
    const sendOtpButton = page.getByTestId('button-send-otp');
    await expect(sendOtpButton).toBeEnabled();
  });
});

test.describe('Authentication - OTP Flow', () => {
  test('should show OTP input after requesting OTP', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('input-phone').fill('9876543210');
    await page.getByTestId('button-send-otp').click();
    
    await expect(page.getByTestId('input-otp')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('button-verify-otp')).toBeVisible();
  });

  test('should verify OTP and redirect to dashboard or registration', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('input-phone').fill('9876543210');
    await page.getByTestId('button-send-otp').click();
    
    await expect(page.getByTestId('input-otp')).toBeVisible({ timeout: 10000 });
    await page.getByTestId('input-otp').fill('123456');
    await page.getByTestId('button-verify-otp').click();
    
    await page.waitForURL((url) => url.pathname !== '/', { timeout: 15000 });
    
    const currentPath = new URL(page.url()).pathname;
    expect(currentPath).not.toBe('/');
  });
});
