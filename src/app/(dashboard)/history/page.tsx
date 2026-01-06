'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { History, Trash2, ChevronRight, Package } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { GlassCard, ActionButton, StatusBadge, ScoreGauge } from '@/components/ui';
import { useStore } from '@/store/useStore';
import { Product, ComplianceReport } from '@/core/types';
import { cn } from '@/lib/utils';

export default function HistoryPage() {
  const router = useRouter();
  const { scanHistory, clearHistory, setCurrentScan } = useStore();

  const handleSelectProduct = (product: Product, report: ComplianceReport) => {
    setCurrentScan(product, report);
    router.push(`/product/${product.barcode}`);
  };

  const handleClearHistory = () => {
    clearHistory();
    toast.success('History cleared');
  };

  if (scanHistory.length === 0) {
    return (
      <div className="max-w-lg mx-auto">
        <motion.div
          className="text-center py-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gray-100 mb-6"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <History className="w-10 h-10 text-gray-400" />
          </motion.div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">No Scan History</h1>
          <p className="text-gray-500 mb-6">
            Products you scan will appear here for quick access.
          </p>
          <ActionButton
            variant="primary"
            onClick={() => router.push('/scan')}
            icon={<Package className="w-5 h-5" />}
          >
            Scan Your First Product
          </ActionButton>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Scan History</h1>
          <p className="text-gray-500 text-sm">
            {scanHistory.length} product{scanHistory.length !== 1 ? 's' : ''} scanned
          </p>
        </div>
        <ActionButton
          variant="ghost"
          size="sm"
          onClick={handleClearHistory}
          icon={<Trash2 className="w-4 h-4" />}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          Clear All
        </ActionButton>
      </motion.div>

      {/* History List */}
      <GlassCard variant="elevated" padding="none" className="overflow-hidden">
        <div className="divide-y divide-gray-100">
          <AnimatePresence>
            {scanHistory.map((item, index) => (
              <HistoryItem
                key={`${item.product.barcode}-${index}`}
                product={item.product}
                report={item.report}
                scannedAt={item.scannedAt}
                onClick={() => handleSelectProduct(item.product, item.report)}
                index={index}
              />
            ))}
          </AnimatePresence>
        </div>
      </GlassCard>
    </div>
  );
}

function HistoryItem({
  product,
  report,
  scannedAt,
  onClick,
  index,
}: {
  product: Product;
  report: ComplianceReport;
  scannedAt: Date;
  onClick: () => void;
  index: number;
}) {
  const timeAgo = getTimeAgo(new Date(scannedAt));

  return (
    <motion.button
      onClick={onClick}
      className="w-full p-4 flex items-center gap-4 hover:bg-gray-50/50 transition-colors text-left group"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.99 }}
    >
      {/* Product Image */}
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-16 h-16 object-cover rounded-xl bg-gray-100 shadow-sm"
        />
      ) : (
        <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center">
          <Package className="w-6 h-6 text-gray-400" />
        </div>
      )}

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-800 truncate group-hover:text-emerald-600 transition-colors">
          {product.name}
        </h3>
        {product.brand && (
          <p className="text-sm text-gray-500 truncate">{product.brand}</p>
        )}
        <div className="flex items-center gap-3 mt-2">
          <StatusBadge status={report.overallStatus} label={report.overallStatus} size="sm" />
          <span className="text-xs text-gray-400">{timeAgo}</span>
        </div>
      </div>

      {/* Score */}
      <div className="hidden sm:flex items-center gap-4">
        <ScoreGauge score={report.healthScore} size="sm" showLabel={false} animated={false} />
        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-emerald-500 transition-colors" />
      </div>
    </motion.button>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return date.toLocaleDateString();
}
