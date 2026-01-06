'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { Scanner } from '@/components/Scanner';
import { useStore } from '@/store/useStore';
import { fetchProductByBarcode } from '@/lib/openfoodfacts';
import { dietaryEngine } from '@/core/DietaryEngine';

export default function ScanPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const { preferences, setCurrentScan, addScan } = useStore();

  const handleScan = async (barcode: string) => {
    setIsLoading(true);

    try {
      const product = await fetchProductByBarcode(barcode);

      if (!product) {
        toast.error(`Product not found for barcode: ${barcode}`, {
          description: 'Try another product or check if the barcode is correct.',
        });
        setIsLoading(false);
        return;
      }

      const report = dietaryEngine.analyzeProduct(product, preferences);

      setCurrentScan(product, report);
      addScan({
        product,
        report,
        scannedAt: new Date(),
      });

      toast.success(`Found: ${product.name}`, {
        description: 'Analyzing dietary compliance...',
      });

      // Navigate to product page
      router.push(`/product/${barcode}`);
    } catch (err) {
      console.error('Scan error:', err);
      toast.error('Failed to look up product', {
        description: 'Please check your connection and try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="relative">
                <Loader2 className="w-12 h-12 text-emerald-600 animate-spin" />
                <div className="absolute inset-0 w-12 h-12 rounded-full animate-ping bg-emerald-500/20" />
              </div>
              <div className="text-center">
                <p className="text-gray-800 font-medium">Looking up product...</p>
                <p className="text-sm text-gray-500">This may take a moment</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Scanner onScan={handleScan} />
    </>
  );
}
