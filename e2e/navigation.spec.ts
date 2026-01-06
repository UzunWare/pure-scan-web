import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    // Set onboarding as completed
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('purescan-storage', JSON.stringify({
        state: {
          hasCompletedOnboarding: true,
          scanHistory: [],
          preferences: {}
        },
        version: 0
      }));
    });
  });

  test('should have bottom navigation tabs', async ({ page }) => {
    await page.goto('/scan');

    // Should see navigation tabs
    await expect(page.getByRole('link', { name: /scan/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /history/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /settings/i })).toBeVisible();
  });

  test('should navigate between pages', async ({ page }) => {
    await page.goto('/scan');

    // Navigate to history
    await page.getByRole('link', { name: /history/i }).click();
    await expect(page).toHaveURL('/history');

    // Navigate to settings
    await page.getByRole('link', { name: /settings/i }).click();
    await expect(page).toHaveURL('/settings');

    // Navigate back to scan
    await page.getByRole('link', { name: /scan/i }).click();
    await expect(page).toHaveURL('/scan');
  });

  test('should highlight active navigation tab', async ({ page }) => {
    await page.goto('/scan');

    // Scan tab should be active
    const scanLink = page.getByRole('link', { name: /scan/i });
    await expect(scanLink).toHaveClass(/active|selected|text-emerald/);
  });

  test('should redirect root to scan page', async ({ page }) => {
    await page.goto('/');

    // Should redirect to scan
    await expect(page).toHaveURL('/scan');
  });
});
