'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Loader2, AlertCircle } from 'lucide-react';
import { ProductResult } from '@/components/ProductResult';
import { GlassCard, ActionButton } from '@/components/ui';
import { useStore } from '@/store/useStore';
import { dietaryEngine } from '@/core/DietaryEngine';

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const barcode = params.barcode as string;

  const { currentProduct, currentReport, preferences, setCurrentScan, addScan } = useStore();

  // Check if we have the product in state
  const hasProduct = currentProduct?.barcode === barcode && currentReport;

  const handleBack = () => {
    router.push('/scan');
  };

  const handleSelectAlternative = (product: typeof currentProduct, report: typeof currentReport) => {
    if (product && report) {
      setCurrentScan(product, report);
      addScan({
        product,
        report,
        scannedAt: new Date(),
      });
      router.push(`/product/${product.barcode}`);
    }
  };

  // If we don't have the product, redirect to scanner
  useEffect(() => {
    if (!hasProduct) {
      toast.error('Product not found', {
        description: 'Please scan the product again.',
      });
      router.push('/scan');
    }
  }, [hasProduct, router]);

  if (!hasProduct) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <GlassCard variant="elevated" padding="lg" className="text-center max-w-sm">
            <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading product...</p>
          </GlassCard>
        </motion.div>
      </div>
    );
  }

  return (
    <ProductResult
      product={currentProduct!}
      report={currentReport!}
      preferences={preferences}
      onBack={handleBack}
      onSelectAlternative={handleSelectAlternative}
    />
  );
}
