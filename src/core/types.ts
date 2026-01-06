// PureScan Core Types

export interface UserPreferences {
  // Religious preferences
  isHalal: boolean;
  isKosher: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
  // Allergens (Top 9)
  avoidPeanuts: boolean;
  avoidTreeNuts: boolean;
  avoidMilk: boolean;
  avoidEggs: boolean;
  avoidWheat: boolean;
  avoidSoy: boolean;
  avoidFish: boolean;
  avoidShellfish: boolean;
  avoidSesame: boolean;
  // Medical conditions
  hasDiabetes: boolean;
  hasKidneyDisease: boolean;
  // Other
  avoidAlcohol: boolean;
  avoidPork: boolean;
  avoidGelatin: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  nameVariations?: string[];
  isHaram: boolean;
  isMashbooh: boolean;
  isNotKosher: boolean;
  isAnimalDerived: boolean;
  containsPeanuts: boolean;
  containsTreeNuts: boolean;
  containsMilk: boolean;
  containsEggs: boolean;
  containsWheat: boolean;
  containsSoy: boolean;
  containsFish: boolean;
  containsShellfish: boolean;
  containsSesame: boolean;
  isArtificialAdditive: boolean;
  sugarContentLevel?: 'none' | 'low' | 'medium' | 'high';
  sodiumContentLevel?: 'none' | 'low' | 'medium' | 'high';
  eNumber?: string;
  description?: string;
}

export interface NutritionalInfo {
  calories?: number;
  fat?: number;
  saturatedFat?: number;
  carbohydrates?: number;
  sugars?: number;
  fiber?: number;
  protein?: number;
  sodium?: number;
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand?: string;
  category?: string;
  imageUrl?: string;
  nutritionalInfo: NutritionalInfo;
  healthScore?: number;
  isVerified: boolean;
  verificationSource?: string;
  rawIngredientsText?: string;
  ingredients: Ingredient[];
}

export type ComplianceStatus = 'allowed' | 'avoid' | 'caution';

export interface ComplianceIssue {
  type: 'religious' | 'allergen' | 'medical' | 'preference';
  severity: 'high' | 'medium' | 'low';
  ingredient: string;
  reason: string;
}

export interface ComplianceReport {
  overallStatus: ComplianceStatus;
  healthScore: number;
  issues: ComplianceIssue[];
  // Detailed breakdown
  halalStatus: ComplianceStatus;
  kosherStatus: ComplianceStatus;
  veganStatus: ComplianceStatus;
  allergenAlerts: string[];
  medicalWarnings: string[];
}

export interface ScanResult {
  product: Product;
  report: ComplianceReport;
  scannedAt: Date;
}

// OpenFoodFacts API types
export interface OpenFoodFactsProduct {
  code: string;
  product_name?: string;
  brands?: string;
  categories?: string;
  image_url?: string;
  ingredients_text?: string;
  nutriments?: {
    'energy-kcal_100g'?: number;
    fat_100g?: number;
    'saturated-fat_100g'?: number;
    carbohydrates_100g?: number;
    sugars_100g?: number;
    fiber_100g?: number;
    proteins_100g?: number;
    sodium_100g?: number;
    salt_100g?: number;
  };
  nutriscore_grade?: string;
  nova_group?: number;
}

export interface OpenFoodFactsResponse {
  status: number;
  status_verbose: string;
  product?: OpenFoodFactsProduct;
}

// Price Comparison Types
export interface Store {
  id: string;
  name: string;
  chain?: string;
  country: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  logoUrl?: string;
  websiteUrl?: string;
}

export interface ProductPrice {
  id: string;
  productId: string;
  store: Store;
  price: number;
  currency: string;
  unit: 'item' | 'kg' | 'lb' | 'oz';
  isOnSale: boolean;
  salePrice?: number;
  saleEndsAt?: Date;
  updatedAt: Date;
}

export interface PriceComparison {
  productId: string;
  productName: string;
  lowestPrice: ProductPrice;
  highestPrice: ProductPrice;
  averagePrice: number;
  priceCount: number;
  allPrices: ProductPrice[];
  savings?: number; // Difference between highest and lowest
}

// Travel Mode Types
export interface TravelLocation {
  countryCode: string;
  countryName: string;
  region?: string;
}

export interface RegionRule {
  countryCode: string;
  bannedAdditives: string[]; // E-numbers or ingredient names banned in this region
  restrictedAdditives: { additive: string; maxAmount?: number; note: string }[];
  localHalalCertifications: string[];
  localKosherCertifications: string[];
  commonLocalIngredients: { name: string; description: string; isRisky: boolean }[];
}
