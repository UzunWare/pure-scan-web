'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ExternalLink, AlertCircle, Info, AlertTriangle, Heart, Shield, Leaf, ChevronRight, Plane, MapPin } from 'lucide-react';
import { Product, ComplianceReport, UserPreferences } from '@/core/types';
import { GlassCard, ActionButton, StatusBadge, ScoreGauge } from '@/components/ui';
import { ReviewSection } from './ReviewSection';
import { AlternativesSection } from './AlternativesSection';
import { PriceComparisonSection } from './PriceComparison';
import { useLocation } from '@/contexts/LocationContext';
import { getRegionWarnings, getRegionRule } from '@/core/RegionRules';
import { cn } from '@/lib/utils';

interface ProductResultProps {
  product: Product;
  report: ComplianceReport;
  preferences: UserPreferences;
  onBack: () => void;
  onSelectAlternative?: (product: Product, report: ComplianceReport) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function ProductResult({ product, report, preferences, onBack, onSelectAlternative }: ProductResultProps) {
  const { getActiveLocation, travelMode, travelDestination } = useLocation();
  const activeLocation = getActiveLocation();

  // Get region-specific warnings
  const regionWarnings = activeLocation && product.rawIngredientsText
    ? getRegionWarnings(product.rawIngredientsText, activeLocation.countryCode)
    : [];

  const statusConfig = {
    allowed: {
      gradient: 'from-emerald-500 to-teal-600',
      bgGradient: 'from-emerald-50 to-teal-50',
      text: 'Safe to Consume',
      icon: Shield,
    },
    avoid: {
      gradient: 'from-red-500 to-rose-600',
      bgGradient: 'from-red-50 to-rose-50',
      text: 'Not Recommended',
      icon: AlertCircle,
    },
    caution: {
      gradient: 'from-amber-500 to-orange-500',
      bgGradient: 'from-amber-50 to-orange-50',
      text: 'Consume with Caution',
      icon: AlertTriangle,
    },
  };

  const config = statusConfig[report.overallStatus];
  const StatusIcon = config.icon;

  return (
    <motion.div
      className="max-w-2xl mx-auto space-y-6 pb-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header Card */}
      <motion.div variants={itemVariants}>
        <GlassCard variant="elevated" padding="none" className="overflow-hidden">
          {/* Gradient Header */}
          <div className={cn('bg-gradient-to-r p-6 text-white', config.gradient)}>
            <motion.button
              onClick={onBack}
              className="flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors group"
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
              <span>Back to Scanner</span>
            </motion.button>

            <div className="flex items-start gap-4">
              {product.imageUrl && (
                <motion.img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-24 h-24 object-cover rounded-xl bg-white shadow-lg"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                />
              )}
              <div className="flex-1 min-w-0">
                <motion.h1
                  className="text-2xl font-bold truncate"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {product.name}
                </motion.h1>
                {product.brand && (
                  <motion.p
                    className="text-white/80 mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    {product.brand}
                  </motion.p>
                )}
                <motion.div
                  className="mt-3 flex items-center gap-2"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <StatusIcon className="w-5 h-5" />
                  <span className="font-semibold">{config.text}</span>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Health Score */}
          <div className="p-6 flex justify-center">
            <div className="text-center">
              <ScoreGauge score={report.healthScore} size="xl" showLabel />
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Issues Alert */}
      <AnimatePresence>
        {report.issues.length > 0 && (
          <motion.div variants={itemVariants}>
            <GlassCard
              variant="default"
              padding="md"
              className={cn('border-red-200/50 bg-red-50/80')}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-red-100 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-red-800">
                    {report.issues.length} Issue{report.issues.length > 1 ? 's' : ''} Found
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {report.issues.map((issue, index) => (
                      <motion.li
                        key={index}
                        className="flex items-start gap-2 text-sm text-red-700"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <ChevronRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>
                          <span className="font-medium capitalize">{issue.ingredient}</span>
                          {' - '}
                          {issue.reason}
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compliance Cards */}
      <motion.div variants={itemVariants}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ComplianceCard
            icon={Shield}
            title="Halal"
            status={report.halalStatus}
            description={
              report.halalStatus === 'allowed'
                ? 'No haram ingredients'
                : report.halalStatus === 'caution'
                ? 'Doubtful ingredients'
                : 'Contains haram'
            }
          />
          <ComplianceCard
            icon={Heart}
            title="Kosher"
            status={report.kosherStatus}
            description={
              report.kosherStatus === 'allowed'
                ? 'Appears compliant'
                : 'May not be kosher'
            }
          />
          <ComplianceCard
            icon={Leaf}
            title="Vegan"
            status={report.veganStatus}
            description={
              report.veganStatus === 'allowed'
                ? 'Plant-based'
                : 'Animal-derived'
            }
          />
        </div>
      </motion.div>

      {/* Allergen Alerts */}
      <AnimatePresence>
        {report.allergenAlerts.length > 0 && (
          <motion.div variants={itemVariants}>
            <GlassCard
              variant="default"
              padding="md"
              className="border-amber-200/50 bg-amber-50/80"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 rounded-xl">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-amber-800 mb-3">
                    Allergen Warnings
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {report.allergenAlerts.map((allergen, index) => (
                      <motion.span
                        key={index}
                        className="px-3 py-1.5 bg-amber-100 text-amber-800 rounded-full text-sm font-medium border border-amber-200"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        {allergen}
                      </motion.span>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Medical Warnings */}
      <AnimatePresence>
        {report.medicalWarnings.length > 0 && (
          <motion.div variants={itemVariants}>
            <GlassCard
              variant="default"
              padding="md"
              className="border-purple-200/50 bg-purple-50/80"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-100 rounded-xl">
                  <Heart className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-purple-800 mb-2">
                    Medical Considerations
                  </h3>
                  <ul className="space-y-1">
                    {report.medicalWarnings.map((warning, index) => (
                      <motion.li
                        key={index}
                        className="text-sm text-purple-700 flex items-start gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <ChevronRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        {warning}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Region-Specific Warnings */}
      <AnimatePresence>
        {regionWarnings.length > 0 && activeLocation && (
          <motion.div variants={itemVariants}>
            <GlassCard
              variant="default"
              padding="md"
              className="border-blue-200/50 bg-blue-50/80"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-xl">
                  {travelMode ? (
                    <Plane className="w-5 h-5 text-blue-600" />
                  ) : (
                    <MapPin className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-blue-800">
                      Region Warnings
                    </h3>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                      {activeLocation.countryName}
                    </span>
                    {travelMode && travelDestination && (
                      <span className="px-2 py-0.5 bg-blue-200 text-blue-800 text-xs font-medium rounded-full flex items-center gap-1">
                        <Plane className="w-3 h-3" />
                        Travel Mode
                      </span>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {regionWarnings.map((warning, index) => (
                      <motion.li
                        key={index}
                        className="text-sm text-blue-700 flex items-start gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-500" />
                        {warning}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nutritional Info */}
      {product.nutritionalInfo && (
        <motion.div variants={itemVariants}>
          <GlassCard variant="default" padding="md">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Info className="w-4 h-4" />
              Nutrition Facts (per 100g)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {product.nutritionalInfo.calories !== undefined && (
                <NutritionItem
                  label="Calories"
                  value={`${Math.round(product.nutritionalInfo.calories)}`}
                  unit="kcal"
                />
              )}
              {product.nutritionalInfo.protein !== undefined && (
                <NutritionItem
                  label="Protein"
                  value={product.nutritionalInfo.protein.toFixed(1)}
                  unit="g"
                />
              )}
              {product.nutritionalInfo.carbohydrates !== undefined && (
                <NutritionItem
                  label="Carbs"
                  value={product.nutritionalInfo.carbohydrates.toFixed(1)}
                  unit="g"
                />
              )}
              {product.nutritionalInfo.sugars !== undefined && (
                <NutritionItem
                  label="Sugars"
                  value={product.nutritionalInfo.sugars.toFixed(1)}
                  unit="g"
                  highlight={product.nutritionalInfo.sugars > 15}
                />
              )}
              {product.nutritionalInfo.fat !== undefined && (
                <NutritionItem
                  label="Fat"
                  value={product.nutritionalInfo.fat.toFixed(1)}
                  unit="g"
                />
              )}
              {product.nutritionalInfo.saturatedFat !== undefined && (
                <NutritionItem
                  label="Sat. Fat"
                  value={product.nutritionalInfo.saturatedFat.toFixed(1)}
                  unit="g"
                  highlight={product.nutritionalInfo.saturatedFat > 5}
                />
              )}
              {product.nutritionalInfo.fiber !== undefined && (
                <NutritionItem
                  label="Fiber"
                  value={product.nutritionalInfo.fiber.toFixed(1)}
                  unit="g"
                />
              )}
              {product.nutritionalInfo.sodium !== undefined && (
                <NutritionItem
                  label="Sodium"
                  value={Math.round(product.nutritionalInfo.sodium).toString()}
                  unit="mg"
                  highlight={product.nutritionalInfo.sodium > 600}
                />
              )}
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Ingredients */}
      {product.rawIngredientsText && (
        <motion.div variants={itemVariants}>
          <GlassCard variant="subtle" padding="md">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Info className="w-4 h-4" />
              Ingredients
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {product.rawIngredientsText}
            </p>
          </GlassCard>
        </motion.div>
      )}

      {/* Price Comparison Section */}
      <motion.div variants={itemVariants}>
        <PriceComparisonSection product={product} />
      </motion.div>

      {/* Alternatives Section */}
      {onSelectAlternative && (
        <motion.div variants={itemVariants}>
          <AlternativesSection
            currentProduct={product}
            currentReport={report}
            preferences={preferences}
            onSelectAlternative={onSelectAlternative}
          />
        </motion.div>
      )}

      {/* Reviews Section */}
      <motion.div variants={itemVariants}>
        <ReviewSection productId={product.barcode} />
      </motion.div>

      {/* Source */}
      {product.verificationSource && (
        <motion.div variants={itemVariants}>
          <div className="text-center text-xs text-gray-400 pt-4">
            <span>Data source: {product.verificationSource}</span>
            <a
              href={`https://world.openfoodfacts.org/product/${product.barcode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 ml-2 text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              View on OpenFoodFacts
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function ComplianceCard({
  icon: Icon,
  title,
  status,
  description,
}: {
  icon: React.ElementType;
  title: string;
  status: 'allowed' | 'avoid' | 'caution';
  description: string;
}) {
  const statusColors = {
    allowed: {
      bg: 'bg-emerald-50/80',
      border: 'border-emerald-200/50',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      titleColor: 'text-emerald-800',
    },
    avoid: {
      bg: 'bg-red-50/80',
      border: 'border-red-200/50',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      titleColor: 'text-red-800',
    },
    caution: {
      bg: 'bg-amber-50/80',
      border: 'border-amber-200/50',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      titleColor: 'text-amber-800',
    },
  };

  const colors = statusColors[status];

  return (
    <motion.div
      className={cn(
        'p-4 rounded-2xl border backdrop-blur-sm',
        colors.bg,
        colors.border
      )}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-start gap-3">
        <div className={cn('p-2 rounded-xl', colors.iconBg)}>
          <Icon className={cn('w-4 h-4', colors.iconColor)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className={cn('font-semibold text-sm', colors.titleColor)}>{title}</h4>
            <StatusBadge status={status} label={status} size="sm" showIcon={false} />
          </div>
          <p className="text-xs text-gray-600">{description}</p>
        </div>
      </div>
    </motion.div>
  );
}

function NutritionItem({
  label,
  value,
  unit,
  highlight = false,
}: {
  label: string;
  value: string;
  unit: string;
  highlight?: boolean;
}) {
  return (
    <motion.div
      className={cn(
        'text-center p-3 rounded-xl transition-colors',
        highlight ? 'bg-red-50 border border-red-100' : 'bg-gray-50/80'
      )}
      whileHover={{ scale: 1.02 }}
    >
      <div className={cn('text-xl font-bold', highlight ? 'text-red-600' : 'text-gray-800')}>
        {value}
        <span className="text-sm font-normal ml-0.5">{unit}</span>
      </div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </motion.div>
  );
}
