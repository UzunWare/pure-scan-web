// PureScan Price Comparison Engine

import { Store, ProductPrice, PriceComparison } from './types';

// Mock store data for demo purposes
// In production, this would come from Supabase
const MOCK_STORES: Store[] = [
  {
    id: 'store-1',
    name: 'Walmart',
    chain: 'Walmart',
    country: 'US',
    address: '123 Main St',
    logoUrl: '/stores/walmart.png',
    websiteUrl: 'https://walmart.com',
  },
  {
    id: 'store-2',
    name: 'Target',
    chain: 'Target',
    country: 'US',
    address: '456 Oak Ave',
    logoUrl: '/stores/target.png',
    websiteUrl: 'https://target.com',
  },
  {
    id: 'store-3',
    name: 'Whole Foods',
    chain: 'Whole Foods Market',
    country: 'US',
    address: '789 Organic Blvd',
    logoUrl: '/stores/wholefoods.png',
    websiteUrl: 'https://wholefoodsmarket.com',
  },
  {
    id: 'store-4',
    name: 'Kroger',
    chain: 'Kroger',
    country: 'US',
    address: '321 Grocery Lane',
    logoUrl: '/stores/kroger.png',
    websiteUrl: 'https://kroger.com',
  },
  {
    id: 'store-5',
    name: 'Costco',
    chain: 'Costco Wholesale',
    country: 'US',
    address: '555 Bulk Rd',
    logoUrl: '/stores/costco.png',
    websiteUrl: 'https://costco.com',
  },
];

// Generate mock prices for a product
function generateMockPrices(productId: string, basePrice: number): ProductPrice[] {
  const priceVariations = [0.8, 0.9, 1.0, 1.1, 1.2]; // 80% to 120% of base price
  const now = new Date();

  return MOCK_STORES.map((store, index) => {
    const variation = priceVariations[index % priceVariations.length];
    const price = Math.round(basePrice * variation * 100) / 100;
    const isOnSale = Math.random() > 0.7; // 30% chance of sale
    const salePrice = isOnSale ? Math.round(price * 0.85 * 100) / 100 : undefined;

    return {
      id: `price-${productId}-${store.id}`,
      productId,
      store,
      price,
      currency: 'USD',
      unit: 'item' as const,
      isOnSale,
      salePrice,
      saleEndsAt: isOnSale ? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) : undefined,
      updatedAt: new Date(now.getTime() - Math.random() * 48 * 60 * 60 * 1000), // Within last 48 hours
    };
  });
}

// Get estimated base price from product category/name
function estimateBasePrice(productName: string, category?: string): number {
  const name = productName.toLowerCase();
  const cat = category?.toLowerCase() || '';

  // Price estimation based on common product types
  if (name.includes('chocolate') || name.includes('candy')) {
    return 3.99;
  }
  if (name.includes('cookies') || name.includes('biscuit')) {
    return 4.49;
  }
  if (name.includes('cereal')) {
    return 5.99;
  }
  if (name.includes('spread') || name.includes('nutella')) {
    return 6.99;
  }
  if (name.includes('snack') || name.includes('chips')) {
    return 3.49;
  }
  if (cat.includes('beverage') || cat.includes('drink')) {
    return 2.49;
  }
  if (cat.includes('dairy') || cat.includes('milk')) {
    return 4.99;
  }
  if (cat.includes('frozen')) {
    return 7.99;
  }

  // Default price
  return 4.99;
}

class PriceEngine {
  // Get price comparison for a product
  async getPriceComparison(
    productId: string,
    productName: string,
    category?: string
  ): Promise<PriceComparison | null> {
    // In production, this would query Supabase
    // For now, generate mock data
    const basePrice = estimateBasePrice(productName, category);
    const allPrices = generateMockPrices(productId, basePrice);

    if (allPrices.length === 0) {
      return null;
    }

    // Calculate effective prices (considering sales)
    const effectivePrices = allPrices.map((p) => ({
      ...p,
      effectivePrice: p.isOnSale && p.salePrice ? p.salePrice : p.price,
    }));

    // Sort by effective price
    effectivePrices.sort((a, b) => a.effectivePrice - b.effectivePrice);

    const lowestPrice = effectivePrices[0];
    const highestPrice = effectivePrices[effectivePrices.length - 1];

    const totalPrice = effectivePrices.reduce((sum, p) => sum + p.effectivePrice, 0);
    const averagePrice = Math.round((totalPrice / effectivePrices.length) * 100) / 100;

    const savings = Math.round((highestPrice.effectivePrice - lowestPrice.effectivePrice) * 100) / 100;

    return {
      productId,
      productName,
      lowestPrice,
      highestPrice,
      averagePrice,
      priceCount: allPrices.length,
      allPrices: effectivePrices,
      savings: savings > 0 ? savings : undefined,
    };
  }

  // Report a new price (for community contributions)
  async reportPrice(
    productId: string,
    storeId: string,
    price: number,
    isOnSale: boolean = false,
    salePrice?: number
  ): Promise<boolean> {
    // In production, this would insert into Supabase
    console.log('Price reported:', { productId, storeId, price, isOnSale, salePrice });
    return true;
  }

  // Get nearby stores
  async getNearbyStores(
    latitude: number,
    longitude: number,
    radiusKm: number = 10
  ): Promise<Store[]> {
    // In production, this would query by geolocation
    // For now, return mock stores
    return MOCK_STORES.slice(0, 3);
  }
}

export const priceEngine = new PriceEngine();
