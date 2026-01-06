// OpenFoodFacts API Wrapper
// Fetches real product data by barcode

import { OpenFoodFactsResponse, OpenFoodFactsProduct, Product, Ingredient } from '@/core/types';

const API_BASE_URL = 'https://world.openfoodfacts.org/api/v2';

/**
 * Fetch product data from OpenFoodFacts API by barcode
 */
export async function fetchProductByBarcode(barcode: string): Promise<Product | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/product/${barcode}.json`,
      {
        headers: {
          'User-Agent': 'PureScan/1.0 (https://purescan.app)',
        },
      }
    );

    if (!response.ok) {
      console.error('OpenFoodFacts API error:', response.status);
      return null;
    }

    const data: OpenFoodFactsResponse = await response.json();

    if (data.status !== 1 || !data.product) {
      console.log('Product not found in OpenFoodFacts');
      return null;
    }

    return transformOpenFoodFactsProduct(data.product);
  } catch (error) {
    console.error('Error fetching from OpenFoodFacts:', error);
    return null;
  }
}

/**
 * Transform OpenFoodFacts product to our Product type
 */
function transformOpenFoodFactsProduct(offProduct: OpenFoodFactsProduct): Product {
  const nutriments = offProduct.nutriments || {};

  return {
    id: offProduct.code,
    barcode: offProduct.code,
    name: offProduct.product_name || 'Unknown Product',
    brand: offProduct.brands,
    category: offProduct.categories?.split(',')[0]?.trim(),
    imageUrl: offProduct.image_url,
    nutritionalInfo: {
      calories: nutriments['energy-kcal_100g'],
      fat: nutriments.fat_100g,
      saturatedFat: nutriments['saturated-fat_100g'],
      carbohydrates: nutriments.carbohydrates_100g,
      sugars: nutriments.sugars_100g,
      fiber: nutriments.fiber_100g,
      protein: nutriments.proteins_100g,
      sodium: nutriments.sodium_100g !== undefined
        ? nutriments.sodium_100g * 1000 // Convert to mg
        : nutriments.salt_100g !== undefined
          ? nutriments.salt_100g * 400 // Salt to sodium conversion
          : undefined,
    },
    healthScore: calculateNutriScore(offProduct),
    isVerified: true,
    verificationSource: 'OpenFoodFacts',
    rawIngredientsText: offProduct.ingredients_text,
    ingredients: parseIngredients(offProduct.ingredients_text),
  };
}

/**
 * Convert Nutri-Score grade to numeric score
 */
function calculateNutriScore(product: OpenFoodFactsProduct): number {
  const gradeMap: Record<string, number> = {
    'a': 90,
    'b': 75,
    'c': 55,
    'd': 35,
    'e': 15,
  };

  if (product.nutriscore_grade) {
    return gradeMap[product.nutriscore_grade.toLowerCase()] || 50;
  }

  // Fallback: penalize by NOVA group (ultra-processed indicator)
  if (product.nova_group) {
    const novaScores: Record<number, number> = {
      1: 80, // Unprocessed
      2: 65, // Processed culinary
      3: 50, // Processed
      4: 30, // Ultra-processed
    };
    return novaScores[product.nova_group] || 50;
  }

  return 50; // Default score
}

/**
 * Parse raw ingredients text into structured ingredients
 * Note: This is a simplified parser. In production, use NLP/AI for better accuracy
 */
function parseIngredients(ingredientsText?: string): Ingredient[] {
  if (!ingredientsText) return [];

  // Split by common delimiters
  const rawIngredients = ingredientsText
    .toLowerCase()
    .replace(/\([^)]*\)/g, '') // Remove parenthetical info
    .split(/[,;]/)
    .map(i => i.trim())
    .filter(i => i.length > 0);

  return rawIngredients.map((name, index) => ({
    id: `ing-${index}`,
    name: name,
    isHaram: false,
    isMashbooh: false,
    isNotKosher: false,
    isAnimalDerived: false,
    containsPeanuts: false,
    containsTreeNuts: false,
    containsMilk: false,
    containsEggs: false,
    containsWheat: false,
    containsSoy: false,
    containsFish: false,
    containsShellfish: false,
    containsSesame: false,
    isArtificialAdditive: false,
  }));
}

/**
 * Search products by name/query
 */
export async function searchProducts(query: string, page: number = 1): Promise<Product[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/search?search_terms=${encodeURIComponent(query)}&page=${page}&page_size=20&json=true`,
      {
        headers: {
          'User-Agent': 'PureScan/1.0 (https://purescan.app)',
        },
      }
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    if (!data.products || !Array.isArray(data.products)) {
      return [];
    }

    return data.products
      .filter((p: OpenFoodFactsProduct) => p.product_name)
      .map((p: OpenFoodFactsProduct) => transformOpenFoodFactsProduct(p));
  } catch (error) {
    console.error('Error searching products:', error);
    return [];
  }
}
