'use client';

import { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, TrendingUp, Loader2 } from 'lucide-react';
import { Product, ComplianceReport, UserPreferences } from '@/core/types';
import { alternativesEngine, Alternative } from '@/core/AlternativesEngine';
import { HealthScoreGauge } from './HealthScoreGauge';
import { ComplianceBadge } from './ComplianceBadge';

interface AlternativesSectionProps {
  currentProduct: Product;
  currentReport: ComplianceReport;
  preferences: UserPreferences;
  onSelectAlternative: (product: Product, report: ComplianceReport) => void;
}

export function AlternativesSection({
  currentProduct,
  currentReport,
  preferences,
  onSelectAlternative,
}: AlternativesSectionProps) {
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAlternatives();
  }, [currentProduct.barcode]);

  const loadAlternatives = async () => {
    // Only show alternatives if the product has issues or low score
    if (currentReport.healthScore >= 80 && currentReport.issues.length === 0) {
      setAlternatives([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const results = await alternativesEngine.findAlternatives(
        currentProduct,
        currentReport,
        preferences,
        5
      );
      setAlternatives(results);
    } catch (err) {
      console.error('Failed to load alternatives:', err);
      setError('Could not load alternatives');
    } finally {
      setIsLoading(false);
    }
  };

  // Don't show section if product is already good
  if (!isLoading && alternatives.length === 0 && currentReport.healthScore >= 80) {
    return null;
  }

  return (
    <div className="border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 border-b">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-800">Healthier Alternatives</h3>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          We found better options based on your preferences
        </p>
      </div>

      {/* Content */}
      <div className="p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-purple-600 animate-spin" />
            <span className="ml-2 text-gray-600">Finding alternatives...</span>
          </div>
        ) : error ? (
          <div className="text-center py-6 text-gray-500">{error}</div>
        ) : alternatives.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <Sparkles className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No better alternatives found in this category</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alternatives.map((alt) => (
              <AlternativeCard
                key={alt.product.barcode}
                alternative={alt}
                onSelect={() => onSelectAlternative(alt.product, alt.report)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AlternativeCard({
  alternative,
  onSelect,
}: {
  alternative: Alternative;
  onSelect: () => void;
}) {
  const { product, report, reasons, improvement } = alternative;

  return (
    <button
      onClick={onSelect}
      className="w-full p-3 border rounded-xl hover:border-purple-300 hover:bg-purple-50/50 transition-all text-left group"
    >
      <div className="flex items-start gap-3">
        {/* Product Image */}
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-16 h-16 object-cover rounded-lg bg-gray-100"
          />
        ) : (
          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-gray-400" />
          </div>
        )}

        {/* Product Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-medium text-gray-800 truncate">{product.name}</h4>
              {product.brand && (
                <p className="text-sm text-gray-500 truncate">{product.brand}</p>
              )}
            </div>
            <HealthScoreGauge score={report.healthScore} size="sm" />
          </div>

          {/* Improvement Badge */}
          {improvement.healthScore > 0 && (
            <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
              <TrendingUp className="w-3 h-3" />
              +{improvement.healthScore} score
            </div>
          )}

          {/* Reasons */}
          {reasons.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {reasons.map((reason, idx) => (
                <span
                  key={idx}
                  className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full"
                >
                  {reason}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Arrow */}
        <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-purple-600 transition-colors mt-5" />
      </div>
    </button>
  );
}
