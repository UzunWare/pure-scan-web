import { test, expect } from '@playwright/test';

test.describe('History Page', () => {
  test.beforeEach(async ({ page }) => {
    // Set onboarding as completed with some scan history
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('purescan-storage', JSON.stringify({
        state: {
          hasCompletedOnboarding: true,
          scanHistory: [
            {
              id: 'test-1',
              product: {
                barcode: '3017620422003',
                name: 'Nutella',
                brand: 'Ferrero',
                imageUrl: null,
                ingredients: ['sugar', 'palm oil', 'hazelnuts'],
                rawIngredientsText: 'Sugar, Palm Oil, Hazelnuts (13%), Skimmed Milk Powder (8.7%), Fat-Reduced Cocoa (7.4%)',
              },
              report: {
                overallStatus: 'caution',
                healthScore: 35,
                issues: [{ ingredient: 'palm oil', reason: 'High in saturated fat' }],
                allergenAlerts: ['Milk', 'Nuts'],
                halalStatus: 'allowed',
                kosherStatus: 'caution',
                veganStatus: 'avoid',
                medicalWarnings: [],
              },
              scannedAt: new Date().toISOString(),
            },
          ],
          preferences: {
            isHalal: true,
            avoidMilk: true,
          }
        },
        version: 0
      }));
    });
  });

  test('should display history page with scanned products', async ({ page }) => {
    await page.goto('/history');

    // Should see history header
    await expect(page.getByRole('heading', { name: /history/i })).toBeVisible();

    // Should see the scanned product
    await expect(page.getByText('Nutella')).toBeVisible();
    await expect(page.getByText('Ferrero')).toBeVisible();
  });

  test('should show empty state when no history', async ({ page }) => {
    // Clear history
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

    await page.goto('/history');

    // Should see empty state
    await expect(page.getByText(/no scans yet|empty|start scanning/i)).toBeVisible();
  });

  test('should navigate to product details from history', async ({ page }) => {
    await page.goto('/history');

    // Click on the product
    await page.getByText('Nutella').click();

    // Should show product details
    await expect(page.getByText(/safe to consume|not recommended|consume with caution/i)).toBeVisible();
  });

  test('should display health score for scanned products', async ({ page }) => {
    await page.goto('/history');

    // Should see health score indicator
    await expect(page.getByText(/35|health/i)).toBeVisible();
  });

  test('should clear history', async ({ page }) => {
    await page.goto('/history');

    // Find and click clear button if available
    const clearButton = page.getByRole('button', { name: /clear|delete all/i });
    if (await clearButton.isVisible()) {
      await clearButton.click();

      // Confirm if there's a confirmation dialog
      const confirmButton = page.getByRole('button', { name: /confirm|yes/i });
      if (await confirmButton.isVisible()) {
        await confirmButton.click();
      }

      // Should show empty state
      await expect(page.getByText(/no scans yet|empty/i)).toBeVisible();
    }
  });
});
