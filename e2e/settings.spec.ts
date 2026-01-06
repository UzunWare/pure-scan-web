import { test, expect } from '@playwright/test';

test.describe('Settings Page', () => {
  test.beforeEach(async ({ page }) => {
    // Set onboarding as completed
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('purescan-storage', JSON.stringify({
        state: {
          hasCompletedOnboarding: true,
          scanHistory: [],
          preferences: {
            isHalal: false,
            isKosher: false,
            isVegan: false,
            isVegetarian: false,
            avoidPork: false,
            avoidAlcohol: false,
            avoidPeanuts: false,
            avoidTreeNuts: false,
            avoidMilk: false,
            avoidEggs: false,
            avoidWheat: false,
            avoidSoy: false,
            avoidFish: false,
            avoidShellfish: false,
            avoidSesame: false,
            hasDiabetes: false,
            hasKidneyDisease: false,
          }
        },
        version: 0
      }));
    });
  });

  test('should display settings page with preference categories', async ({ page }) => {
    await page.goto('/settings');

    // Should see page header
    await expect(page.getByRole('heading', { name: /dietary preferences/i })).toBeVisible();

    // Should see preference categories
    await expect(page.getByText(/religious/i)).toBeVisible();
    await expect(page.getByText(/lifestyle/i)).toBeVisible();
    await expect(page.getByText(/allergens/i)).toBeVisible();
    await expect(page.getByText(/medical/i)).toBeVisible();
  });

  test('should display travel mode section', async ({ page }) => {
    await page.goto('/settings');

    // Should see travel mode
    await expect(page.getByText(/travel mode/i)).toBeVisible();
    await expect(page.getByText(/your location/i)).toBeVisible();
  });

  test('should toggle dietary preferences', async ({ page }) => {
    await page.goto('/settings');

    // Find the Halal toggle and click it
    const halalSection = page.locator('text=Halal').locator('..');
    const halalToggle = halalSection.getByRole('button');

    // Click to enable
    await halalToggle.click();

    // Verify preference is saved in localStorage
    const storage = await page.evaluate(() => localStorage.getItem('purescan-storage'));
    expect(storage).toContain('"isHalal":true');
  });

  test('should toggle travel mode', async ({ page }) => {
    await page.goto('/settings');

    // Find the travel mode toggle
    const travelModeSection = page.locator('text=Travel Mode').locator('..').locator('..');
    const toggle = travelModeSection.getByRole('button').first();

    // Click to enable travel mode
    await toggle.click();

    // Should show destination picker
    await expect(page.getByText(/traveling to/i)).toBeVisible();
  });

  test('should select travel destination', async ({ page }) => {
    await page.goto('/settings');

    // Enable travel mode first
    const travelModeSection = page.locator('text=Travel Mode').locator('..').locator('..');
    const toggle = travelModeSection.getByRole('button').first();
    await toggle.click();

    // Click on destination selector
    await page.getByText(/select destination/i).click();

    // Should show destination list
    await expect(page.getByText('United States')).toBeVisible();
    await expect(page.getByText('European Union')).toBeVisible();
    await expect(page.getByText('Malaysia')).toBeVisible();

    // Select a destination
    await page.getByText('European Union').click();

    // Should show region info
    await expect(page.getByText(/additives banned/i)).toBeVisible();
  });

  test('should reset all preferences', async ({ page }) => {
    await page.goto('/settings');

    // First enable some preferences
    const halalSection = page.locator('text=Halal').locator('..');
    await halalSection.getByRole('button').click();

    // Click reset button
    await page.getByRole('button', { name: /reset all/i }).click();

    // Preferences should be reset
    const storage = await page.evaluate(() => localStorage.getItem('purescan-storage'));
    const parsed = JSON.parse(storage || '{}');
    expect(parsed.state?.preferences?.isHalal).toBeFalsy();
  });

  test('should display allergen toggles', async ({ page }) => {
    await page.goto('/settings');

    // Should see all allergen options
    await expect(page.getByText('Peanuts')).toBeVisible();
    await expect(page.getByText('Tree Nuts')).toBeVisible();
    await expect(page.getByText('Milk/Dairy')).toBeVisible();
    await expect(page.getByText('Eggs')).toBeVisible();
    await expect(page.getByText('Wheat/Gluten')).toBeVisible();
    await expect(page.getByText('Soy')).toBeVisible();
    await expect(page.getByText('Fish')).toBeVisible();
    await expect(page.getByText('Shellfish')).toBeVisible();
    await expect(page.getByText('Sesame')).toBeVisible();
  });
});
