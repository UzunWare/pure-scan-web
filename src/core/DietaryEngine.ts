// PureScan Dietary Engine
// The core logic for analyzing products against user preferences

import {
  UserPreferences,
  Product,
  Ingredient,
  ComplianceReport,
  ComplianceStatus,
  ComplianceIssue,
} from './types';

// Known problematic ingredients database
const HARAM_INGREDIENTS = [
  'pork', 'bacon', 'ham', 'lard', 'pork gelatin', 'pork fat',
  'alcohol', 'ethanol', 'wine', 'beer', 'rum', 'whiskey', 'vodka',
  'liquor', 'brandy', 'champagne', 'sake',
];

const MASHBOOH_INGREDIENTS = [
  'gelatin', 'glycerin', 'glycerol', 'mono and diglycerides',
  'monoglycerides', 'diglycerides', 'l-cysteine', 'enzymes',
  'rennet', 'pepsin', 'lipase', 'natural flavors', 'natural flavours',
  'emulsifier', 'shortening', 'vanilla extract',
];

const NON_KOSHER_INGREDIENTS = [
  'pork', 'bacon', 'ham', 'lard', 'shellfish', 'shrimp', 'crab',
  'lobster', 'oyster', 'clam', 'mussel', 'scallop',
];

const ANIMAL_DERIVED_INGREDIENTS = [
  // Dairy products
  'milk', 'butter', 'cream', 'cheese', 'yogurt', 'ghee', 'curd',
  'whey', 'casein', 'lactose',
  // Eggs
  'egg', 'eggs', 'albumin', 'globulin', 'lysozyme', 'mayonnaise',
  'meringue', 'ovalbumin', 'ovomucin',
  // Meat-derived
  'gelatin', 'collagen', 'lard', 'tallow',
  'carmine', 'cochineal', 'shellac', 'isinglass',
  'bone char', 'lanolin', 'keratin', 'elastin', 'retinol',
  // Fish/seafood derived
  'vitamin d3', 'omega-3', 'fish oil',
  // Bee products
  'bee pollen', 'royal jelly', 'honey', 'beeswax', 'propolis',
  // Other
  'pepsin', 'rennet',
];

const ALLERGEN_MAP: Record<string, string[]> = {
  peanuts: ['peanut', 'peanuts', 'arachis', 'groundnut', 'monkey nuts'],
  treeNuts: ['almond', 'walnut', 'cashew', 'pistachio', 'hazelnut', 'pecan', 'macadamia', 'brazil nut', 'chestnut', 'pine nut'],
  milk: ['milk', 'dairy', 'cream', 'butter', 'cheese', 'whey', 'casein', 'lactose', 'ghee', 'yogurt', 'curd'],
  eggs: ['egg', 'eggs', 'albumin', 'globulin', 'lysozyme', 'mayonnaise', 'meringue', 'ovalbumin', 'ovomucin'],
  wheat: ['wheat', 'flour', 'bread', 'gluten', 'semolina', 'durum', 'spelt', 'kamut', 'farina', 'couscous'],
  soy: ['soy', 'soya', 'soybean', 'edamame', 'tofu', 'tempeh', 'miso', 'tamari', 'lecithin'],
  fish: ['fish', 'cod', 'salmon', 'tuna', 'sardine', 'anchovy', 'bass', 'catfish', 'haddock', 'halibut', 'mackerel', 'tilapia', 'trout'],
  shellfish: ['shellfish', 'shrimp', 'prawn', 'crab', 'lobster', 'crayfish', 'clam', 'mussel', 'oyster', 'scallop', 'squid', 'octopus'],
  sesame: ['sesame', 'tahini', 'halvah', 'hummus', 'sesame oil', 'sesame seeds'],
};

export class DietaryEngine {
  /**
   * Analyze a product against user preferences and return a compliance report
   */
  analyzeProduct(product: Product, preferences: UserPreferences): ComplianceReport {
    const issues: ComplianceIssue[] = [];
    const ingredientsText = (product.rawIngredientsText || '').toLowerCase();

    // Check Halal compliance
    const halalStatus = this.checkHalalCompliance(ingredientsText, preferences, issues);

    // Check Kosher compliance
    const kosherStatus = this.checkKosherCompliance(ingredientsText, preferences, issues);

    // Check Vegan/Vegetarian compliance
    const veganStatus = this.checkVeganCompliance(ingredientsText, preferences, issues);

    // Check allergens
    const allergenAlerts = this.checkAllergens(ingredientsText, preferences, issues);

    // Check medical conditions
    const medicalWarnings = this.checkMedicalConditions(product, preferences, issues);

    // Calculate health score
    const healthScore = this.calculateHealthScore(product);

    // Determine overall status
    const overallStatus = this.determineOverallStatus(issues);

    return {
      overallStatus,
      healthScore,
      issues,
      halalStatus,
      kosherStatus,
      veganStatus,
      allergenAlerts,
      medicalWarnings,
    };
  }

  private checkHalalCompliance(
    ingredientsText: string,
    preferences: UserPreferences,
    issues: ComplianceIssue[]
  ): ComplianceStatus {
    if (!preferences.isHalal) return 'allowed';

    // Check for definitely haram ingredients
    for (const ingredient of HARAM_INGREDIENTS) {
      if (ingredientsText.includes(ingredient)) {
        issues.push({
          type: 'religious',
          severity: 'high',
          ingredient,
          reason: `Contains ${ingredient} which is not Halal`,
        });
        return 'avoid';
      }
    }

    // Check for mashbooh (doubtful) ingredients
    for (const ingredient of MASHBOOH_INGREDIENTS) {
      if (ingredientsText.includes(ingredient)) {
        issues.push({
          type: 'religious',
          severity: 'medium',
          ingredient,
          reason: `Contains ${ingredient} - source unknown, may not be Halal`,
        });
        return 'caution';
      }
    }

    // Check pork preference
    if (preferences.avoidPork) {
      const porkTerms = ['pork', 'bacon', 'ham', 'lard', 'pig'];
      for (const term of porkTerms) {
        if (ingredientsText.includes(term)) {
          issues.push({
            type: 'religious',
            severity: 'high',
            ingredient: term,
            reason: `Contains ${term}`,
          });
          return 'avoid';
        }
      }
    }

    // Check alcohol preference
    if (preferences.avoidAlcohol) {
      const alcoholTerms = ['alcohol', 'ethanol', 'wine', 'beer', 'rum', 'whiskey', 'vodka', 'liquor'];
      for (const term of alcoholTerms) {
        if (ingredientsText.includes(term)) {
          issues.push({
            type: 'religious',
            severity: 'high',
            ingredient: term,
            reason: `Contains ${term}`,
          });
          return 'avoid';
        }
      }
    }

    return 'allowed';
  }

  private checkKosherCompliance(
    ingredientsText: string,
    preferences: UserPreferences,
    issues: ComplianceIssue[]
  ): ComplianceStatus {
    if (!preferences.isKosher) return 'allowed';

    for (const ingredient of NON_KOSHER_INGREDIENTS) {
      if (ingredientsText.includes(ingredient)) {
        issues.push({
          type: 'religious',
          severity: 'high',
          ingredient,
          reason: `Contains ${ingredient} which is not Kosher`,
        });
        return 'avoid';
      }
    }

    // Check for gelatin (non-kosher unless specified)
    if (ingredientsText.includes('gelatin') && !ingredientsText.includes('kosher gelatin')) {
      issues.push({
        type: 'religious',
        severity: 'medium',
        ingredient: 'gelatin',
        reason: 'Contains gelatin - may not be Kosher certified',
      });
      return 'caution';
    }

    return 'allowed';
  }

  private checkVeganCompliance(
    ingredientsText: string,
    preferences: UserPreferences,
    issues: ComplianceIssue[]
  ): ComplianceStatus {
    if (!preferences.isVegan && !preferences.isVegetarian) return 'allowed';

    for (const ingredient of ANIMAL_DERIVED_INGREDIENTS) {
      if (ingredientsText.includes(ingredient)) {
        // For vegetarians, some animal products are OK (dairy, eggs, honey)
        if (preferences.isVegetarian && !preferences.isVegan) {
          const vegetarianOk = [
            // Dairy
            'milk', 'butter', 'cream', 'cheese', 'yogurt', 'ghee', 'curd',
            'whey', 'casein', 'lactose',
            // Eggs
            'egg', 'eggs', 'albumin', 'globulin', 'lysozyme', 'mayonnaise',
            'meringue', 'ovalbumin', 'ovomucin',
            // Bee products
            'honey', 'beeswax', 'propolis', 'royal jelly', 'bee pollen',
          ];
          if (vegetarianOk.some(ok => ingredient === ok || ingredient.includes(ok))) {
            continue;
          }
        }

        const severity = preferences.isVegan ? 'high' : 'medium';
        issues.push({
          type: 'preference',
          severity,
          ingredient,
          reason: `Contains ${ingredient} which is animal-derived`,
        });

        if (preferences.isVegan) {
          return 'avoid';
        }
      }
    }

    // Check for meat if vegetarian
    if (preferences.isVegetarian) {
      const meatTerms = ['meat', 'beef', 'chicken', 'pork', 'lamb', 'turkey', 'duck', 'veal'];
      for (const term of meatTerms) {
        if (ingredientsText.includes(term)) {
          issues.push({
            type: 'preference',
            severity: 'high',
            ingredient: term,
            reason: `Contains ${term}`,
          });
          return 'avoid';
        }
      }
    }

    return issues.length > 0 ? 'caution' : 'allowed';
  }

  private checkAllergens(
    ingredientsText: string,
    preferences: UserPreferences,
    issues: ComplianceIssue[]
  ): string[] {
    const alerts: string[] = [];

    const allergenChecks: Array<{ pref: keyof UserPreferences; key: keyof typeof ALLERGEN_MAP; name: string }> = [
      { pref: 'avoidPeanuts', key: 'peanuts', name: 'Peanuts' },
      { pref: 'avoidTreeNuts', key: 'treeNuts', name: 'Tree Nuts' },
      { pref: 'avoidMilk', key: 'milk', name: 'Milk/Dairy' },
      { pref: 'avoidEggs', key: 'eggs', name: 'Eggs' },
      { pref: 'avoidWheat', key: 'wheat', name: 'Wheat/Gluten' },
      { pref: 'avoidSoy', key: 'soy', name: 'Soy' },
      { pref: 'avoidFish', key: 'fish', name: 'Fish' },
      { pref: 'avoidShellfish', key: 'shellfish', name: 'Shellfish' },
      { pref: 'avoidSesame', key: 'sesame', name: 'Sesame' },
    ];

    for (const check of allergenChecks) {
      if (preferences[check.pref]) {
        const terms = ALLERGEN_MAP[check.key];
        for (const term of terms) {
          if (ingredientsText.includes(term)) {
            alerts.push(check.name);
            issues.push({
              type: 'allergen',
              severity: 'high',
              ingredient: term,
              reason: `Contains ${term} - ${check.name} allergen detected`,
            });
            break; // Only add each allergen type once
          }
        }
      }
    }

    return alerts;
  }

  private checkMedicalConditions(
    product: Product,
    preferences: UserPreferences,
    issues: ComplianceIssue[]
  ): string[] {
    const warnings: string[] = [];
    const nutrition = product.nutritionalInfo;

    // Diabetes check - high sugar warning
    if (preferences.hasDiabetes && nutrition.sugars !== undefined) {
      if (nutrition.sugars > 15) { // More than 15g per 100g is high
        warnings.push('High sugar content - not suitable for diabetics');
        issues.push({
          type: 'medical',
          severity: 'high',
          ingredient: `${nutrition.sugars}g sugar per 100g`,
          reason: 'High sugar content may affect blood glucose levels',
        });
      } else if (nutrition.sugars > 5) {
        warnings.push('Moderate sugar content');
        issues.push({
          type: 'medical',
          severity: 'medium',
          ingredient: `${nutrition.sugars}g sugar per 100g`,
          reason: 'Contains moderate sugar - monitor intake',
        });
      }
    }

    // Kidney disease check - sodium and potassium
    if (preferences.hasKidneyDisease && nutrition.sodium !== undefined) {
      // Sodium in mg (converted from g if necessary)
      const sodiumMg = nutrition.sodium > 10 ? nutrition.sodium : nutrition.sodium * 1000;
      if (sodiumMg > 600) { // More than 600mg per 100g is high
        warnings.push('High sodium content - caution for kidney disease');
        issues.push({
          type: 'medical',
          severity: 'high',
          ingredient: `${sodiumMg}mg sodium per 100g`,
          reason: 'High sodium may be harmful for kidney disease patients',
        });
      }
    }

    return warnings;
  }

  /**
   * Calculate a health score from 0-100 based on nutritional info
   */
  calculateHealthScore(product: Product): number {
    const nutrition = product.nutritionalInfo;
    let score = 70; // Base score

    // Penalize high sugar
    if (nutrition.sugars !== undefined) {
      if (nutrition.sugars > 20) score -= 20;
      else if (nutrition.sugars > 10) score -= 10;
      else if (nutrition.sugars < 5) score += 5;
    }

    // Penalize high saturated fat
    if (nutrition.saturatedFat !== undefined) {
      if (nutrition.saturatedFat > 10) score -= 15;
      else if (nutrition.saturatedFat > 5) score -= 8;
    }

    // Penalize high sodium
    if (nutrition.sodium !== undefined) {
      const sodiumMg = nutrition.sodium > 10 ? nutrition.sodium : nutrition.sodium * 1000;
      if (sodiumMg > 1000) score -= 15;
      else if (sodiumMg > 500) score -= 8;
    }

    // Reward fiber
    if (nutrition.fiber !== undefined) {
      if (nutrition.fiber > 6) score += 10;
      else if (nutrition.fiber > 3) score += 5;
    }

    // Reward protein
    if (nutrition.protein !== undefined) {
      if (nutrition.protein > 15) score += 10;
      else if (nutrition.protein > 8) score += 5;
    }

    // Ensure score is within bounds
    return Math.max(0, Math.min(100, score));
  }

  private determineOverallStatus(issues: ComplianceIssue[]): ComplianceStatus {
    const hasHighSeverity = issues.some(i => i.severity === 'high');
    const hasMediumSeverity = issues.some(i => i.severity === 'medium');

    if (hasHighSeverity) return 'avoid';
    if (hasMediumSeverity) return 'caution';
    return 'allowed';
  }
}

// Export singleton instance
export const dietaryEngine = new DietaryEngine();
