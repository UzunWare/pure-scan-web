// PureScan Region-Specific Rules
// Contains banned/restricted additives and local certifications by country

import { RegionRule } from './types';

// E-numbers and additives that are banned or restricted in various countries
export const REGION_RULES: Record<string, RegionRule> = {
  US: {
    countryCode: 'US',
    bannedAdditives: [], // Most additives are allowed in US
    restrictedAdditives: [],
    localHalalCertifications: ['ISNA', 'IFANCA', 'ISA'],
    localKosherCertifications: ['OU', 'OK', 'Star-K', 'Kof-K'],
    commonLocalIngredients: [
      { name: 'High Fructose Corn Syrup', description: 'Common sweetener in US products', isRisky: true },
      { name: 'Yellow 5', description: 'Tartrazine - synthetic color', isRisky: true },
      { name: 'Yellow 6', description: 'Sunset Yellow - synthetic color', isRisky: true },
    ],
  },

  EU: {
    countryCode: 'EU',
    bannedAdditives: [
      'E127', // Erythrosine (banned in some applications)
      'E128', // Red 2G (banned)
      'E154', // Brown FK (banned)
      'E161g', // Canthaxanthin (restricted)
      'Potassium Bromate', // Banned in EU
      'BHA', // Restricted
      'BHT', // Restricted
      'rBGH', // Recombinant bovine growth hormone
      'Azodicarbonamide', // Banned
      'Brominated Vegetable Oil', // Banned
      'Olestra', // Banned
    ],
    restrictedAdditives: [
      { additive: 'E102', note: 'Tartrazine - requires warning label' },
      { additive: 'E104', note: 'Quinoline Yellow - requires warning label' },
      { additive: 'E110', note: 'Sunset Yellow - requires warning label' },
      { additive: 'E122', note: 'Carmoisine - requires warning label' },
      { additive: 'E124', note: 'Ponceau 4R - requires warning label' },
      { additive: 'E129', note: 'Allura Red - requires warning label' },
    ],
    localHalalCertifications: ['HMC', 'HFA', 'HALAL FOOD AUTHORITY'],
    localKosherCertifications: ['KLBD', 'Manchester Beth Din'],
    commonLocalIngredients: [],
  },

  UK: {
    countryCode: 'UK',
    bannedAdditives: [
      'Potassium Bromate',
      'Azodicarbonamide',
      'Brominated Vegetable Oil',
      'rBGH',
    ],
    restrictedAdditives: [
      { additive: 'E102', note: 'Tartrazine - linked to hyperactivity' },
      { additive: 'E110', note: 'Sunset Yellow - linked to hyperactivity' },
      { additive: 'E122', note: 'Carmoisine - linked to hyperactivity' },
      { additive: 'E124', note: 'Ponceau 4R - linked to hyperactivity' },
      { additive: 'E129', note: 'Allura Red - linked to hyperactivity' },
    ],
    localHalalCertifications: ['HMC', 'HFA', 'HALAL MONITORING COMMITTEE'],
    localKosherCertifications: ['KLBD', 'Manchester Beth Din', 'Federation of Synagogues'],
    commonLocalIngredients: [],
  },

  MY: {
    countryCode: 'MY',
    bannedAdditives: [
      'E120', // Cochineal/Carmine (from insects - not halal)
    ],
    restrictedAdditives: [],
    localHalalCertifications: ['JAKIM', 'JABATAN KEMAJUAN ISLAM MALAYSIA'],
    localKosherCertifications: [],
    commonLocalIngredients: [
      { name: 'Belacan', description: 'Fermented shrimp paste', isRisky: true },
      { name: 'Cincalok', description: 'Fermented shrimp', isRisky: true },
    ],
  },

  ID: {
    countryCode: 'ID',
    bannedAdditives: [],
    restrictedAdditives: [],
    localHalalCertifications: ['MUI', 'LPPOM MUI', 'BPJPH'],
    localKosherCertifications: [],
    commonLocalIngredients: [
      { name: 'Terasi', description: 'Fermented shrimp paste', isRisky: true },
    ],
  },

  AE: {
    countryCode: 'AE',
    bannedAdditives: [
      'E120', // Carmine (not halal)
      'E441', // Gelatin (if not halal-certified)
    ],
    restrictedAdditives: [],
    localHalalCertifications: ['ESMA', 'EMIRATES AUTHORITY'],
    localKosherCertifications: [],
    commonLocalIngredients: [],
  },

  SA: {
    countryCode: 'SA',
    bannedAdditives: [
      'E120', // Carmine
      'E441', // Gelatin (if not halal-certified)
      'E542', // Bone phosphate
    ],
    restrictedAdditives: [],
    localHalalCertifications: ['SFDA', 'SASO'],
    localKosherCertifications: [],
    commonLocalIngredients: [],
  },

  JP: {
    countryCode: 'JP',
    bannedAdditives: [
      'Potassium Bromate', // Restricted in some applications
    ],
    restrictedAdditives: [],
    localHalalCertifications: ['JHA', 'JAPAN HALAL ASSOCIATION'],
    localKosherCertifications: [],
    commonLocalIngredients: [
      { name: 'Dashi', description: 'Fish stock - contains bonito', isRisky: true },
      { name: 'Mirin', description: 'Sweet rice wine - contains alcohol', isRisky: true },
    ],
  },

  IN: {
    countryCode: 'IN',
    bannedAdditives: [
      'Potassium Bromate', // Banned in 2016
    ],
    restrictedAdditives: [],
    localHalalCertifications: ['JAMIAT ULAMA-I-HIND', 'HALAL INDIA'],
    localKosherCertifications: [],
    commonLocalIngredients: [
      { name: 'Asafoetida', description: 'Common spice, sometimes mixed with wheat', isRisky: false },
    ],
  },

  AU: {
    countryCode: 'AU',
    bannedAdditives: [
      'E128', // Red 2G
    ],
    restrictedAdditives: [],
    localHalalCertifications: ['AFIC', 'ICCV', 'SICHMA'],
    localKosherCertifications: ['KA', 'Kosher Australia'],
    commonLocalIngredients: [],
  },

  CA: {
    countryCode: 'CA',
    bannedAdditives: [],
    restrictedAdditives: [],
    localHalalCertifications: ['ISNA Canada', 'HFSAA'],
    localKosherCertifications: ['COR', 'MK', 'CRC'],
    commonLocalIngredients: [],
  },
};

// Get region rule by country code
export function getRegionRule(countryCode: string): RegionRule | null {
  const normalizedCode = countryCode.toUpperCase();

  // Check for exact match first
  if (REGION_RULES[normalizedCode]) {
    return REGION_RULES[normalizedCode];
  }

  // EU member states fall back to EU rules
  const euCountries = ['DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'AT', 'PT', 'GR', 'SE', 'DK', 'FI', 'IE', 'PL', 'CZ', 'HU', 'RO', 'BG', 'HR', 'SK', 'SI', 'LT', 'LV', 'EE', 'CY', 'MT', 'LU'];
  if (euCountries.includes(normalizedCode)) {
    return REGION_RULES['EU'];
  }

  return null;
}

// Check if an ingredient/additive is banned in a region
export function isBannedInRegion(ingredient: string, countryCode: string): { banned: boolean; note?: string } {
  const rule = getRegionRule(countryCode);
  if (!rule) {
    return { banned: false };
  }

  const normalizedIngredient = ingredient.toLowerCase();

  // Check banned additives
  for (const banned of rule.bannedAdditives) {
    if (normalizedIngredient.includes(banned.toLowerCase())) {
      return { banned: true, note: `${banned} is banned in ${countryCode}` };
    }
  }

  return { banned: false };
}

// Check if an ingredient/additive is restricted in a region
export function isRestrictedInRegion(ingredient: string, countryCode: string): { restricted: boolean; note?: string } {
  const rule = getRegionRule(countryCode);
  if (!rule) {
    return { restricted: false };
  }

  const normalizedIngredient = ingredient.toLowerCase();

  // Check restricted additives
  for (const restricted of rule.restrictedAdditives) {
    if (normalizedIngredient.includes(restricted.additive.toLowerCase())) {
      return { restricted: true, note: restricted.note };
    }
  }

  return { restricted: false };
}

// Get all warnings for a product's ingredients in a specific region
export function getRegionWarnings(ingredients: string, countryCode: string): string[] {
  const warnings: string[] = [];
  const rule = getRegionRule(countryCode);

  if (!rule) {
    return warnings;
  }

  const normalizedIngredients = ingredients.toLowerCase();

  // Check for banned additives
  for (const banned of rule.bannedAdditives) {
    if (normalizedIngredients.includes(banned.toLowerCase())) {
      warnings.push(`Contains ${banned} which is banned in ${countryCode}`);
    }
  }

  // Check for restricted additives
  for (const restricted of rule.restrictedAdditives) {
    if (normalizedIngredients.includes(restricted.additive.toLowerCase())) {
      warnings.push(`${restricted.additive}: ${restricted.note}`);
    }
  }

  // Check for risky local ingredients
  for (const localIng of rule.commonLocalIngredients) {
    if (localIng.isRisky && normalizedIngredients.includes(localIng.name.toLowerCase())) {
      warnings.push(`Contains ${localIng.name}: ${localIng.description}`);
    }
  }

  return warnings;
}

// Country code to name mapping
export const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States',
  UK: 'United Kingdom',
  EU: 'European Union',
  MY: 'Malaysia',
  ID: 'Indonesia',
  AE: 'United Arab Emirates',
  SA: 'Saudi Arabia',
  JP: 'Japan',
  IN: 'India',
  AU: 'Australia',
  CA: 'Canada',
  DE: 'Germany',
  FR: 'France',
  IT: 'Italy',
  ES: 'Spain',
  NL: 'Netherlands',
};
