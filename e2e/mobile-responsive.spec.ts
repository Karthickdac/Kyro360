import { test, expect } from '@playwright/test';

const MOBILE_VIEWPORT = { width: 375, height: 667 };
const TABLET_VIEWPORT = { width: 768, height: 1024 };
const DESKTOP_VIEWPORT = { width: 1280, height: 720 };

test.describe('Mobile Responsiveness @mobile', () => {
  test.use({ viewport: MOBILE_VIEWPORT });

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

  test('no horizontal scrollbar on mobile login page', async ({ page }) => {
    await page.goto('/');
    
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 5);
  });

  test('buttons should be touch-friendly size on mobile', async ({ page }) => {
    await page.goto('/');
    
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < Math.min(buttonCount, 5); i++) {
      const button = buttons.nth(i);
      const box = await button.boundingBox();
      if (box) {
        expect(box.height).toBeGreaterThanOrEqual(36);
      }
    }
  });

  test('text should be readable on mobile (font size >= 14px)', async ({ page }) => {
    await page.goto('/');
    
    const bodyFontSize = await page.evaluate(() => {
      const body = document.body;
      return parseFloat(window.getComputedStyle(body).fontSize);
    });
    
    expect(bodyFontSize).toBeGreaterThanOrEqual(14);
  });
});

test.describe('Tablet View', () => {
  test.use({ viewport: TABLET_VIEWPORT });

  test('should load page on tablet', async ({ page }) => {
    await page.goto('/');
    
    await expect(page).toHaveURL('/');
    await expect(page.getByTestId('input-phone')).toBeVisible();
  });

  test('no horizontal scrollbar on tablet', async ({ page }) => {
    await page.goto('/');
    
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 5);
  });
});

test.describe('Desktop View', () => {
  test.use({ viewport: DESKTOP_VIEWPORT });

  test('should load page on desktop', async ({ page }) => {
    await page.goto('/');
    
    await expect(page).toHaveURL('/');
    await expect(page.getByTestId('input-phone')).toBeVisible();
  });
});

test.describe('Touch Interactions @mobile', () => {
  test.use({ viewport: MOBILE_VIEWPORT, hasTouch: true });

  test('phone input should be focusable via touch', async ({ page }) => {
    await page.goto('/');
    
    const phoneInput = page.getByTestId('input-phone');
    await phoneInput.tap();
    await expect(phoneInput).toBeFocused();
  });

  test('OTP submit button should be tappable', async ({ page }) => {
    await page.goto('/');
    
    const phoneInput = page.getByTestId('input-phone');
    await phoneInput.fill('9876543210');
    
    const sendButton = page.getByTestId('button-send-otp');
    await expect(sendButton).toBeVisible();
    
    const box = await sendButton.boundingBox();
    if (box) {
      expect(box.height).toBeGreaterThanOrEqual(40);
      expect(box.width).toBeGreaterThanOrEqual(100);
    }
  });
});

test.describe('Orientation Changes @mobile', () => {
  test('should handle portrait to landscape orientation', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await expect(page.getByTestId('input-phone')).toBeVisible();
    
    await page.setViewportSize({ width: 667, height: 375 });
    await expect(page.getByTestId('input-phone')).toBeVisible();
    
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 5);
  });
});
