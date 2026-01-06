import { test, expect } from '@playwright/test';

test.describe('Onboarding Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage to reset onboarding state
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should display onboarding on first visit', async ({ page }) => {
    await page.goto('/');

    // Should see the welcome step
    await expect(page.getByText('Welcome to PureScan')).toBeVisible();
    await expect(page.getByText('Scan food products')).toBeVisible();
  });

  test('should navigate through onboarding steps', async ({ page }) => {
    await page.goto('/');

    // Step 1: Welcome
    await expect(page.getByText('Welcome to PureScan')).toBeVisible();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 2: Preferences
    await expect(page.getByText(/dietary preferences/i)).toBeVisible();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 3: Notifications (or final step)
    await page.getByRole('button', { name: /get started|continue/i }).click();

    // Should redirect to scan page after onboarding
    await expect(page).toHaveURL('/scan');
  });

  test('should allow selecting dietary preferences', async ({ page }) => {
    await page.goto('/');

    // Navigate to preferences step
    await page.getByRole('button', { name: /continue/i }).click();

    // Should see preference options
    await expect(page.getByText(/halal/i)).toBeVisible();
    await expect(page.getByText(/vegan/i)).toBeVisible();
    await expect(page.getByText(/vegetarian/i)).toBeVisible();
  });

  test('should skip to dashboard if onboarding completed', async ({ page }) => {
    // Set onboarding as completed
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('purescan-storage', JSON.stringify({
        state: { hasCompletedOnboarding: true, scanHistory: [], preferences: {} },
        version: 0
      }));
    });
    await page.goto('/scan');

    // Should be on scan page without onboarding
    await expect(page.getByText(/scan/i)).toBeVisible();
    await expect(page.getByText('Welcome to PureScan')).not.toBeVisible();
  });
});
