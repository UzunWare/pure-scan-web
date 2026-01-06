'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, TrendingDown, Store, Clock, Tag, ChevronDown, ChevronUp, MapPin, ExternalLink } from 'lucide-react';
import { GlassCard, ActionButton } from '@/components/ui';
import { Product, PriceComparison as PriceComparisonType, ProductPrice } from '@/core/types';
import { cn } from '@/lib/utils';

interface PriceComparisonProps {
  product: Product;
}

export function PriceComparisonSection({ product }: PriceComparisonProps) {
  const [comparison, setComparison] = useState<PriceComparisonType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    fetchPrices();
  }, [product.barcode]);

  const fetchPrices = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        productId: product.barcode,
        productName: product.name,
        category: product.category || '',
      });

      const response = await fetch(`/api/prices?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch prices');
      }

      const data = await response.json();
      setComparison(data);
    } catch (err) {
      setError('Unable to load price comparison');
      console.error('Price fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <GlassCard variant="default" padding="md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded animate-pulse w-32 mb-2" />
            <div className="h-3 bg-gray-100 rounded animate-pulse w-48" />
          </div>
        </div>
      </GlassCard>
    );
  }

  if (error || !comparison) {
    return (
      <GlassCard variant="default" padding="md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Price Comparison</h3>
            <p className="text-sm text-gray-500">No price data available</p>
          </div>
        </div>
      </GlassCard>
    );
  }

  const lowestEffectivePrice = comparison.lowestPrice.isOnSale && comparison.lowestPrice.salePrice
    ? comparison.lowestPrice.salePrice
    : comparison.lowestPrice.price;

  return (
    <GlassCard variant="default" padding="none" className="overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Price Comparison</h3>
              <p className="text-sm text-gray-500">
                {comparison.priceCount} stores compared
              </p>
            </div>
          </div>
          {comparison.savings && comparison.savings > 0 && (
            <motion.div
              className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <TrendingDown className="w-4 h-4" />
              <span className="text-sm font-medium">
                Save ${comparison.savings.toFixed(2)}
              </span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Best Price */}
      <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Store className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Lowest Price at</p>
              <p className="font-semibold text-gray-800">
                {comparison.lowestPrice.store.name}
              </p>
            </div>
          </div>
          <div className="text-right">
            {comparison.lowestPrice.isOnSale && comparison.lowestPrice.salePrice ? (
              <div>
                <span className="text-sm text-gray-400 line-through mr-2">
                  ${comparison.lowestPrice.price.toFixed(2)}
                </span>
                <span className="text-2xl font-bold text-green-600">
                  ${comparison.lowestPrice.salePrice.toFixed(2)}
                </span>
                <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-600 text-xs font-medium rounded-full">
                  SALE
                </span>
              </div>
            ) : (
              <span className="text-2xl font-bold text-green-600">
                ${lowestEffectivePrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Expand Toggle */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-3 flex items-center justify-center gap-2 text-gray-500 hover:bg-gray-50 transition-colors"
      >
        <span className="text-sm">
          {isExpanded ? 'Hide all prices' : 'Show all prices'}
        </span>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </button>

      {/* All Prices */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="divide-y divide-gray-100">
              {comparison.allPrices.map((priceInfo, index) => (
                <PriceRow key={priceInfo.id} priceInfo={priceInfo} index={index} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Average Price Footer */}
      <div className="p-3 bg-gray-50 text-center">
        <span className="text-sm text-gray-500">
          Average price: <span className="font-medium">${comparison.averagePrice.toFixed(2)}</span>
        </span>
      </div>
    </GlassCard>
  );
}

function PriceRow({ priceInfo, index }: { priceInfo: ProductPrice; index: number }) {
  const effectivePrice = priceInfo.isOnSale && priceInfo.salePrice
    ? priceInfo.salePrice
    : priceInfo.price;

  const timeAgo = getTimeAgo(new Date(priceInfo.updatedAt));

  return (
    <motion.div
      className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
          <Store className="w-5 h-5 text-gray-500" />
        </div>
        <div>
          <p className="font-medium text-gray-800">{priceInfo.store.name}</p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>Updated {timeAgo}</span>
          </div>
        </div>
      </div>
      <div className="text-right">
        {priceInfo.isOnSale && priceInfo.salePrice ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400 line-through">
              ${priceInfo.price.toFixed(2)}
            </span>
            <span className="text-lg font-bold text-green-600">
              ${priceInfo.salePrice.toFixed(2)}
            </span>
            <Tag className="w-4 h-4 text-red-500" />
          </div>
        ) : (
          <span className="text-lg font-semibold text-gray-800">
            ${effectivePrice.toFixed(2)}
          </span>
        )}
      </div>
    </motion.div>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return date.toLocaleDateString();
}
