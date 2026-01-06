import { DietaryEngine } from '@/core/DietaryEngine';
import { Product, UserPreferences } from '@/core/types';

describe('DietaryEngine', () => {
  let engine: DietaryEngine;

  // Default test preferences - all restrictions disabled
  const defaultPreferences: UserPreferences = {
    isHalal: false,
    isKosher: false,
    isVegetarian: false,
    isVegan: false,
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
    avoidAlcohol: false,
    avoidPork: false,
    avoidGelatin: false,
  };

  // Helper to create a test product
  const createProduct = (overrides: Partial<Product> = {}): Product => ({
    id: 'test-123',
    barcode: '1234567890',
    name: 'Test Product',
    brand: 'Test Brand',
    nutritionalInfo: {
      calories: 100,
      protein: 5,
      carbohydrates: 20,
      sugars: 5,
      fat: 3,
      saturatedFat: 1,
      fiber: 2,
      sodium: 100,
    },
    isVerified: true,
    rawIngredientsText: '',
    ingredients: [],
    ...overrides,
  });

  beforeEach(() => {
    engine = new DietaryEngine();
  });

  describe('Halal Compliance', () => {
    it('should flag products containing pork as haram', () => {
      const product = createProduct({
        rawIngredientsText: 'wheat flour, sugar, pork gelatin, salt',
      });
      const preferences = { ...defaultPreferences, isHalal: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.halalStatus).toBe('avoid');
      expect(report.overallStatus).toBe('avoid');
      expect(report.issues.some(i => i.ingredient.includes('pork'))).toBe(true);
    });

    it('should flag products containing alcohol as haram', () => {
      const product = createProduct({
        rawIngredientsText: 'water, sugar, natural flavors, alcohol',
      });
      const preferences = { ...defaultPreferences, isHalal: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.halalStatus).toBe('avoid');
      expect(report.issues.some(i => i.ingredient === 'alcohol')).toBe(true);
    });

    it('should flag gelatin (unknown source) as mashbooh', () => {
      const product = createProduct({
        rawIngredientsText: 'sugar, corn syrup, gelatin, citric acid',
      });
      const preferences = { ...defaultPreferences, isHalal: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.halalStatus).toBe('caution');
      expect(report.issues.some(i =>
        i.ingredient === 'gelatin' && i.severity === 'medium'
      )).toBe(true);
    });

    it('should allow products with no haram ingredients', () => {
      const product = createProduct({
        rawIngredientsText: 'wheat flour, sugar, vegetable oil, salt',
      });
      const preferences = { ...defaultPreferences, isHalal: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.halalStatus).toBe('allowed');
    });

    it('should not check halal if preference is disabled', () => {
      const product = createProduct({
        rawIngredientsText: 'pork, bacon, ham',
      });
      const preferences = { ...defaultPreferences, isHalal: false };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.halalStatus).toBe('allowed');
    });
  });

  describe('Kosher Compliance', () => {
    it('should flag products containing shellfish as not kosher', () => {
      const product = createProduct({
        rawIngredientsText: 'rice, shrimp, soy sauce, garlic',
      });
      const preferences = { ...defaultPreferences, isKosher: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.kosherStatus).toBe('avoid');
      expect(report.issues.some(i => i.ingredient === 'shrimp')).toBe(true);
    });

    it('should flag products containing pork as not kosher', () => {
      const product = createProduct({
        rawIngredientsText: 'beans, bacon, onions, tomatoes',
      });
      const preferences = { ...defaultPreferences, isKosher: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.kosherStatus).toBe('avoid');
    });

    it('should allow products with kosher-compliant ingredients', () => {
      const product = createProduct({
        rawIngredientsText: 'wheat flour, sugar, eggs, butter',
      });
      const preferences = { ...defaultPreferences, isKosher: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.kosherStatus).toBe('allowed');
    });
  });

  describe('Vegan Compliance', () => {
    it('should flag products containing animal-derived ingredients for vegans', () => {
      const product = createProduct({
        rawIngredientsText: 'flour, sugar, butter, eggs, milk',
      });
      const preferences = { ...defaultPreferences, isVegan: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.veganStatus).toBe('avoid');
      expect(report.issues.some(i => i.type === 'preference')).toBe(true);
    });

    it('should flag casein (hidden dairy) for vegans', () => {
      const product = createProduct({
        rawIngredientsText: 'water, casein, sugar',
      });
      const preferences = { ...defaultPreferences, isVegan: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.veganStatus).toBe('avoid');
      expect(report.issues.some(i => i.ingredient === 'casein')).toBe(true);
    });

    it('should allow plant-based products for vegans', () => {
      const product = createProduct({
        rawIngredientsText: 'oats, water, maple syrup, coconut oil, almonds',
      });
      const preferences = { ...defaultPreferences, isVegan: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.veganStatus).toBe('allowed');
      expect(report.issues.filter(i => i.type === 'preference')).toHaveLength(0);
    });

    it('should allow dairy and eggs for vegetarians (but not vegans)', () => {
      const product = createProduct({
        rawIngredientsText: 'flour, eggs, milk, butter',
      });
      const vegetarianPrefs = { ...defaultPreferences, isVegetarian: true };
      const veganPrefs = { ...defaultPreferences, isVegan: true };

      const vegetarianReport = engine.analyzeProduct(product, vegetarianPrefs);
      const veganReport = engine.analyzeProduct(product, veganPrefs);

      // Vegetarian should be OK with these
      expect(vegetarianReport.veganStatus).toBe('allowed');
      // Vegan should flag these
      expect(veganReport.veganStatus).toBe('avoid');
    });

    it('should flag meat for vegetarians', () => {
      const product = createProduct({
        rawIngredientsText: 'rice, chicken, vegetables, soy sauce',
      });
      const preferences = { ...defaultPreferences, isVegetarian: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.veganStatus).toBe('avoid');
      expect(report.issues.some(i => i.ingredient === 'chicken')).toBe(true);
    });
  });

  describe('Allergen Detection', () => {
    it('should detect peanut allergens', () => {
      const product = createProduct({
        rawIngredientsText: 'sugar, peanut butter, salt, vegetable oil',
      });
      const preferences = { ...defaultPreferences, avoidPeanuts: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.allergenAlerts).toContain('Peanuts');
      expect(report.issues.some(i =>
        i.type === 'allergen' && i.severity === 'high'
      )).toBe(true);
    });

    it('should detect milk/dairy allergens', () => {
      const product = createProduct({
        rawIngredientsText: 'flour, whey protein, sugar, butter',
      });
      const preferences = { ...defaultPreferences, avoidMilk: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.allergenAlerts).toContain('Milk/Dairy');
    });

    it('should detect hidden allergens like casein (dairy)', () => {
      const product = createProduct({
        rawIngredientsText: 'water, casein, sugar',
      });
      const preferences = { ...defaultPreferences, avoidMilk: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.allergenAlerts).toContain('Milk/Dairy');
    });

    it('should detect wheat/gluten allergens', () => {
      const product = createProduct({
        rawIngredientsText: 'wheat flour, sugar, yeast, salt',
      });
      const preferences = { ...defaultPreferences, avoidWheat: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.allergenAlerts).toContain('Wheat/Gluten');
    });

    it('should detect multiple allergens', () => {
      const product = createProduct({
        rawIngredientsText: 'peanuts, milk, egg whites, wheat flour, soy lecithin',
      });
      const preferences = {
        ...defaultPreferences,
        avoidPeanuts: true,
        avoidMilk: true,
        avoidEggs: true,
        avoidWheat: true,
        avoidSoy: true,
      };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.allergenAlerts.length).toBeGreaterThanOrEqual(5);
      expect(report.overallStatus).toBe('avoid');
    });

    it('should not flag allergens when preferences are disabled', () => {
      const product = createProduct({
        rawIngredientsText: 'peanuts, milk, eggs, wheat',
      });

      const report = engine.analyzeProduct(product, defaultPreferences);

      expect(report.allergenAlerts).toHaveLength(0);
    });
  });

  describe('Medical Conditions', () => {
    it('should warn diabetics about high sugar content', () => {
      const product = createProduct({
        nutritionalInfo: {
          sugars: 25, // High sugar (>15g per 100g)
          calories: 200,
        },
      });
      const preferences = { ...defaultPreferences, hasDiabetes: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.medicalWarnings.some(w =>
        w.toLowerCase().includes('sugar') || w.toLowerCase().includes('diabet')
      )).toBe(true);
      expect(report.issues.some(i => i.type === 'medical')).toBe(true);
    });

    it('should warn kidney disease patients about high sodium', () => {
      const product = createProduct({
        nutritionalInfo: {
          sodium: 800, // High sodium (>600mg per 100g)
          calories: 150,
        },
      });
      const preferences = { ...defaultPreferences, hasKidneyDisease: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.medicalWarnings.some(w =>
        w.toLowerCase().includes('sodium') || w.toLowerCase().includes('kidney')
      )).toBe(true);
    });

    it('should not warn for moderate sugar levels if not diabetic', () => {
      const product = createProduct({
        nutritionalInfo: {
          sugars: 25,
          calories: 200,
        },
      });

      const report = engine.analyzeProduct(product, defaultPreferences);

      expect(report.medicalWarnings).toHaveLength(0);
    });
  });

  describe('Health Score Calculation', () => {
    it('should give higher score to nutritious products', () => {
      const healthyProduct = createProduct({
        nutritionalInfo: {
          calories: 100,
          protein: 20,
          carbohydrates: 15,
          sugars: 2,
          fat: 3,
          saturatedFat: 1,
          fiber: 8,
          sodium: 50,
        },
      });

      const unhealthyProduct = createProduct({
        nutritionalInfo: {
          calories: 500,
          protein: 2,
          carbohydrates: 60,
          sugars: 35,
          fat: 25,
          saturatedFat: 15,
          fiber: 0,
          sodium: 1500,
        },
      });

      const healthyScore = engine.calculateHealthScore(healthyProduct);
      const unhealthyScore = engine.calculateHealthScore(unhealthyProduct);

      expect(healthyScore).toBeGreaterThan(unhealthyScore);
      expect(healthyScore).toBeGreaterThanOrEqual(70);
      expect(unhealthyScore).toBeLessThan(50);
    });

    it('should penalize high sugar content', () => {
      const lowSugar = createProduct({
        nutritionalInfo: { sugars: 3, calories: 100 },
      });
      const highSugar = createProduct({
        nutritionalInfo: { sugars: 25, calories: 100 },
      });

      expect(engine.calculateHealthScore(lowSugar)).toBeGreaterThan(
        engine.calculateHealthScore(highSugar)
      );
    });

    it('should reward high fiber content', () => {
      const lowFiber = createProduct({
        nutritionalInfo: { fiber: 1, calories: 100 },
      });
      const highFiber = createProduct({
        nutritionalInfo: { fiber: 10, calories: 100 },
      });

      expect(engine.calculateHealthScore(highFiber)).toBeGreaterThan(
        engine.calculateHealthScore(lowFiber)
      );
    });

    it('should return score between 0 and 100', () => {
      const products = [
        createProduct({ nutritionalInfo: { sugars: 50, saturatedFat: 30, sodium: 2000 } }),
        createProduct({ nutritionalInfo: { protein: 30, fiber: 15 } }),
        createProduct({ nutritionalInfo: {} }),
      ];

      products.forEach(product => {
        const score = engine.calculateHealthScore(product);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('Overall Status Determination', () => {
    it('should return "avoid" when high severity issues exist', () => {
      const product = createProduct({
        rawIngredientsText: 'pork, alcohol, lard',
      });
      const preferences = { ...defaultPreferences, isHalal: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.overallStatus).toBe('avoid');
    });

    it('should return "caution" when only medium severity issues exist', () => {
      const product = createProduct({
        rawIngredientsText: 'sugar, gelatin, natural flavors',
      });
      const preferences = { ...defaultPreferences, isHalal: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.overallStatus).toBe('caution');
    });

    it('should return "allowed" when no issues exist', () => {
      const product = createProduct({
        rawIngredientsText: 'water, sugar, citric acid',
      });
      const preferences = { ...defaultPreferences, isHalal: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.overallStatus).toBe('allowed');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty ingredients text', () => {
      const product = createProduct({
        rawIngredientsText: '',
      });

      const report = engine.analyzeProduct(product, defaultPreferences);

      expect(report).toBeDefined();
      expect(report.overallStatus).toBe('allowed');
    });

    it('should handle undefined ingredients text', () => {
      const product = createProduct({
        rawIngredientsText: undefined,
      });

      const report = engine.analyzeProduct(product, defaultPreferences);

      expect(report).toBeDefined();
    });

    it('should be case insensitive for ingredient matching', () => {
      const product = createProduct({
        rawIngredientsText: 'PORK GELATIN, Bacon, ALCOHOL',
      });
      const preferences = { ...defaultPreferences, isHalal: true };

      const report = engine.analyzeProduct(product, preferences);

      expect(report.halalStatus).toBe('avoid');
    });

    it('should handle products with all preferences enabled', () => {
      const product = createProduct({
        rawIngredientsText: 'water, sugar, salt',
        nutritionalInfo: {
          sugars: 5,
          sodium: 100,
          protein: 0,
          fiber: 0,
        },
      });
      const allPreferences: UserPreferences = {
        isHalal: true,
        isKosher: true,
        isVegetarian: true,
        isVegan: true,
        avoidPeanuts: true,
        avoidTreeNuts: true,
        avoidMilk: true,
        avoidEggs: true,
        avoidWheat: true,
        avoidSoy: true,
        avoidFish: true,
        avoidShellfish: true,
        avoidSesame: true,
        hasDiabetes: true,
        hasKidneyDisease: true,
        avoidAlcohol: true,
        avoidPork: true,
        avoidGelatin: true,
      };

      const report = engine.analyzeProduct(product, allPreferences);

      expect(report).toBeDefined();
      expect(report.overallStatus).toBe('allowed'); // Simple water, sugar, salt product
    });
  });
});
