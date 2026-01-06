import { test, expect } from '@playwright/test';

test.describe('Scan Page', () => {
  test.beforeEach(async ({ page }) => {
    // Set onboarding as completed to skip it
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('purescan-storage', JSON.stringify({
        state: {
          hasCompletedOnboarding: true,
          scanHistory: [],
          preferences: {
            isHalal: true,
            isKosher: false,
            isVegan: false,
            isVegetarian: false,
            avoidPork: true,
            avoidAlcohol: true,
          }
        },
        version: 0
      }));
    });
  });

  test('should display scan page with camera and manual entry options', async ({ page }) => {
    await page.goto('/scan');

    // Should see the scan page header
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/scan/i);

    // Should see manual entry option
    await expect(page.getByText(/enter barcode/i)).toBeVisible();
  });

  test('should allow manual barcode entry', async ({ page }) => {
    await page.goto('/scan');

    // Click on manual entry button/link
    const manualEntryButton = page.getByRole('button', { name: /enter barcode|manual/i });
    if (await manualEntryButton.isVisible()) {
      await manualEntryButton.click();
    }

    // Should see input field for barcode
    const barcodeInput = page.getByPlaceholder(/barcode|product/i);
    await expect(barcodeInput).toBeVisible();
  });

  test('should search for a product by barcode', async ({ page }) => {
    await page.goto('/scan');

    // Enter a known product barcode (Nutella)
    const barcodeInput = page.getByPlaceholder(/barcode|product/i);
    await barcodeInput.fill('3017620422003');

    // Submit the search
    const searchButton = page.getByRole('button', { name: /search|scan|go/i });
    await searchButton.click();

    // Should display loading or product result
    await expect(page.getByText(/loading|searching|analyzing|nutella/i)).toBeVisible({ timeout: 10000 });
  });

  test('should handle invalid barcode gracefully', async ({ page }) => {
    await page.goto('/scan');

    // Enter invalid barcode
    const barcodeInput = page.getByPlaceholder(/barcode|product/i);
    await barcodeInput.fill('0000000000000');

    // Submit
    const searchButton = page.getByRole('button', { name: /search|scan|go/i });
    await searchButton.click();

    // Should show error or not found message
    await expect(page.getByText(/not found|error|unknown|try again/i)).toBeVisible({ timeout: 10000 });
  });
});
