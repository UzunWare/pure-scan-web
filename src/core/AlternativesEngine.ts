// Smart Alternatives Engine
// Finds healthier or more compliant alternatives to scanned products

import { Product, UserPreferences, ComplianceReport } from './types';
import { searchProducts } from '@/lib/openfoodfacts';
import { dietaryEngine } from './DietaryEngine';

export interface Alternative {
  product: Product;
  report: ComplianceReport;
  reasons: string[];
  improvement: {
    healthScore: number; // Difference in health score
    fewerIssues: number; // How many fewer compliance issues
  };
}

export class AlternativesEngine {
  /**
   * Find better alternatives for a product
   * Logic: "If score < 50, find same category with score > 80"
   */
  async findAlternatives(
    currentProduct: Product,
    currentReport: ComplianceReport,
    preferences: UserPreferences,
    limit: number = 5
  ): Promise<Alternative[]> {
    const alternatives: Alternative[] = [];

    // Determine what to search for
    const searchTerms = this.buildSearchTerms(currentProduct);

    for (const term of searchTerms) {
      if (alternatives.length >= limit) break;

      try {
        const products = await searchProducts(term, 1);

        for (const product of products) {
          // Skip the same product
          if (product.barcode === currentProduct.barcode) continue;

          // Analyze the alternative
          const report = dietaryEngine.analyzeProduct(product, preferences);

          // Check if it's actually better
          const isBetter = this.isBetterAlternative(
            currentProduct,
            currentReport,
            product,
            report
          );

          if (isBetter) {
            const reasons = this.getImprovementReasons(
              currentProduct,
              currentReport,
              product,
              report
            );

            alternatives.push({
              product,
              report,
              reasons,
              improvement: {
                healthScore: report.healthScore - currentReport.healthScore,
                fewerIssues: currentReport.issues.length - report.issues.length,
              },
            });

            if (alternatives.length >= limit) break;
          }
        }
      } catch (error) {
        console.error(`Error searching for alternatives with term "${term}":`, error);
      }
    }

    // Sort by improvement (health score difference)
    return alternatives.sort(
      (a, b) => b.improvement.healthScore - a.improvement.healthScore
    );
  }

  private buildSearchTerms(product: Product): string[] {
    const terms: string[] = [];

    // Use category if available
    if (product.category) {
      terms.push(product.category);
    }

    // Use product name keywords
    if (product.name) {
      const keywords = product.name
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 3 && !this.isStopWord(w));

      if (keywords.length > 0) {
        terms.push(keywords.slice(0, 2).join(' '));
      }
    }

    // Fallback to generic healthy terms
    if (terms.length === 0) {
      terms.push('organic healthy');
    }

    return terms.slice(0, 3); // Limit to 3 search terms
  }

  private isStopWord(word: string): boolean {
    const stopWords = new Set([
      'the', 'and', 'with', 'from', 'for', 'original', 'classic',
      'new', 'free', 'extra', 'special', 'premium', 'value'
    ]);
    return stopWords.has(word);
  }

  private isBetterAlternative(
    currentProduct: Product,
    currentReport: ComplianceReport,
    altProduct: Product,
    altReport: ComplianceReport
  ): boolean {
    // Must have a higher health score
    if (altReport.healthScore <= currentReport.healthScore) {
      return false;
    }

    // If current score < 50, alternative must be > 60
    if (currentReport.healthScore < 50 && altReport.healthScore < 60) {
      return false;
    }

    // Must have same or better compliance status
    const statusRank = { allowed: 3, caution: 2, avoid: 1 };
    if (statusRank[altReport.overallStatus] < statusRank[currentReport.overallStatus]) {
      return false;
    }

    // Should have fewer or equal issues
    if (altReport.issues.length > currentReport.issues.length) {
      return false;
    }

    return true;
  }

  private getImprovementReasons(
    currentProduct: Product,
    currentReport: ComplianceReport,
    altProduct: Product,
    altReport: ComplianceReport
  ): string[] {
    const reasons: string[] = [];

    // Health score improvement
    const scoreDiff = altReport.healthScore - currentReport.healthScore;
    if (scoreDiff > 0) {
      reasons.push(`+${scoreDiff} health score`);
    }

    // Fewer issues
    const issuesDiff = currentReport.issues.length - altReport.issues.length;
    if (issuesDiff > 0) {
      reasons.push(`${issuesDiff} fewer dietary concern${issuesDiff > 1 ? 's' : ''}`);
    }

    // Lower sugar
    const currentSugar = currentProduct.nutritionalInfo.sugars || 0;
    const altSugar = altProduct.nutritionalInfo.sugars || 0;
    if (currentSugar > 0 && altSugar < currentSugar) {
      const reduction = Math.round((1 - altSugar / currentSugar) * 100);
      if (reduction > 20) {
        reasons.push(`${reduction}% less sugar`);
      }
    }

    // Lower sodium
    const currentSodium = currentProduct.nutritionalInfo.sodium || 0;
    const altSodium = altProduct.nutritionalInfo.sodium || 0;
    if (currentSodium > 0 && altSodium < currentSodium) {
      const reduction = Math.round((1 - altSodium / currentSodium) * 100);
      if (reduction > 20) {
        reasons.push(`${reduction}% less sodium`);
      }
    }

    // Higher protein
    const currentProtein = currentProduct.nutritionalInfo.protein || 0;
    const altProtein = altProduct.nutritionalInfo.protein || 0;
    if (altProtein > currentProtein && altProtein > 5) {
      reasons.push('Higher protein');
    }

    // Higher fiber
    const currentFiber = currentProduct.nutritionalInfo.fiber || 0;
    const altFiber = altProduct.nutritionalInfo.fiber || 0;
    if (altFiber > currentFiber && altFiber > 3) {
      reasons.push('Higher fiber');
    }

    // Compliance improvements
    if (currentReport.halalStatus !== 'allowed' && altReport.halalStatus === 'allowed') {
      reasons.push('Halal compliant');
    }
    if (currentReport.kosherStatus !== 'allowed' && altReport.kosherStatus === 'allowed') {
      reasons.push('Kosher compliant');
    }
    if (currentReport.veganStatus !== 'allowed' && altReport.veganStatus === 'allowed') {
      reasons.push('Vegan friendly');
    }

    // Fewer allergens
    if (currentReport.allergenAlerts.length > altReport.allergenAlerts.length) {
      reasons.push('Fewer allergens');
    }

    return reasons.slice(0, 4); // Limit to 4 reasons
  }
}

// Export singleton instance
export const alternativesEngine = new AlternativesEngine();
