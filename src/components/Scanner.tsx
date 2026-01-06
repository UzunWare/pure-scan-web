'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Search, Barcode, Sparkles, Zap } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/library';
import { toast } from 'sonner';
import { GlassCard, ActionButton } from '@/components/ui';
import { cn } from '@/lib/utils';

interface ScannerProps {
  onScan: (barcode: string) => void;
}

const sampleBarcodes = [
  { code: '5000159407236', name: 'Cadbury Dairy Milk' },
  { code: '7622210449283', name: 'Oreo Cookies' },
  { code: '3017620422003', name: 'Nutella' },
];

export function Scanner({ onScan }: ScannerProps) {
  const [mode, setMode] = useState<'camera' | 'manual'>('manual');
  const [manualBarcode, setManualBarcode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    return () => {
      if (readerRef.current) {
        readerRef.current.reset();
      }
    };
  }, []);

  const startCamera = async () => {
    setIsScanning(true);
    setMode('camera');

    try {
      const reader = new BrowserMultiFormatReader();
      readerRef.current = reader;

      const videoInputDevices = await reader.listVideoInputDevices();

      if (videoInputDevices.length === 0) {
        toast.error('No camera found on this device');
        setIsScanning(false);
        setMode('manual');
        return;
      }

      const backCamera = videoInputDevices.find(
        (device) =>
          device.label.toLowerCase().includes('back') ||
          device.label.toLowerCase().includes('rear')
      );
      const deviceId = backCamera?.deviceId || videoInputDevices[0].deviceId;

      await reader.decodeFromVideoDevice(
        deviceId,
        videoRef.current!,
        (result, err) => {
          if (result) {
            const barcode = result.getText();
            stopCamera();
            toast.success('Barcode detected!');
            onScan(barcode);
          }
          if (err && !(err.name === 'NotFoundException')) {
            console.error('Scan error:', err);
          }
        }
      );
    } catch (err) {
      console.error('Camera error:', err);
      toast.error('Failed to access camera. Please try manual entry.');
      setIsScanning(false);
      setMode('manual');
    }
  };

  const stopCamera = () => {
    if (readerRef.current) {
      readerRef.current.reset();
      readerRef.current = null;
    }
    setIsScanning(false);
    setMode('manual');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const barcode = manualBarcode.trim();
    if (barcode.length >= 8) {
      onScan(barcode);
      setManualBarcode('');
    } else {
      toast.error('Please enter a valid barcode (8+ digits)');
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Hero Section */}
      <motion.div
        className="text-center py-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="inline-flex items-center justify-center w-20 h-20 rounded-2xl gradient-primary mb-4 shadow-lg shadow-emerald-500/30"
          whileHover={{ scale: 1.05, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
          animate={{
            boxShadow: [
              '0 10px 25px rgba(16, 185, 129, 0.3)',
              '0 15px 35px rgba(16, 185, 129, 0.4)',
              '0 10px 25px rgba(16, 185, 129, 0.3)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Barcode className="w-10 h-10 text-white" />
        </motion.div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Scan a Product</h1>
        <p className="text-gray-500">
          Check if any food product meets your dietary needs
        </p>
      </motion.div>

      {/* Main Scanner Card */}
      <GlassCard variant="elevated" padding="none" className="overflow-hidden">
        {/* Mode Toggle */}
        <div className="flex border-b border-gray-100">
          <motion.button
            onClick={() => {
              stopCamera();
              setMode('manual');
            }}
            className={cn(
              'flex-1 py-4 text-sm font-medium transition-all relative',
              mode === 'manual'
                ? 'text-emerald-600'
                : 'text-gray-500 hover:text-gray-700'
            )}
            whileTap={{ scale: 0.98 }}
          >
            <Search className="w-4 h-4 inline mr-2" />
            Enter Barcode
            {mode === 'manual' && (
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-0.5 gradient-primary"
                layoutId="tab-indicator"
              />
            )}
          </motion.button>
          <motion.button
            onClick={startCamera}
            className={cn(
              'flex-1 py-4 text-sm font-medium transition-all relative',
              mode === 'camera'
                ? 'text-emerald-600'
                : 'text-gray-500 hover:text-gray-700'
            )}
            whileTap={{ scale: 0.98 }}
          >
            <Camera className="w-4 h-4 inline mr-2" />
            Use Camera
            {mode === 'camera' && (
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-0.5 gradient-primary"
                layoutId="tab-indicator"
              />
            )}
          </motion.button>
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {mode === 'manual' ? (
              <motion.form
                key="manual"
                onSubmit={handleManualSubmit}
                className="space-y-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-2">
                  <label
                    htmlFor="barcode"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Product Barcode
                  </label>
                  <motion.div
                    className={cn(
                      'relative rounded-xl transition-all duration-300',
                      isFocused && 'ring-2 ring-emerald-500/50'
                    )}
                    animate={isFocused ? { scale: 1.01 } : { scale: 1 }}
                  >
                    <input
                      id="barcode"
                      type="text"
                      value={manualBarcode}
                      onChange={(e) => setManualBarcode(e.target.value)}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                      placeholder="e.g., 5000159407236"
                      className="w-full px-4 py-4 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors text-lg font-mono"
                      autoComplete="off"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <Barcode className="w-5 h-5" />
                    </div>
                  </motion.div>
                  <p className="text-xs text-gray-500">
                    Find the barcode on the product packaging (usually 8-13 digits)
                  </p>
                </div>
                <ActionButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  icon={<Zap className="w-5 h-5" />}
                >
                  Look Up Product
                </ActionButton>
              </motion.form>
            ) : (
              <motion.div
                key="camera"
                className="space-y-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="relative aspect-[4/3] bg-gray-900 rounded-2xl overflow-hidden shadow-inner">
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    autoPlay
                    muted
                  />
                  {isScanning && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <motion.div
                        className="w-64 h-48 border-2 border-emerald-400 rounded-xl relative"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                      >
                        {/* Corner markers */}
                        <div className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                        <div className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                        <div className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                        <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

                        {/* Scan line */}
                        <motion.div
                          className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
                          animate={{
                            top: ['10%', '90%', '10%'],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                        />
                      </motion.div>
                    </div>
                  )}
                </div>
                <p className="text-center text-sm text-gray-600">
                  Position the barcode within the frame
                </p>
                <ActionButton
                  variant="secondary"
                  size="lg"
                  className="w-full"
                  onClick={stopCamera}
                >
                  Cancel
                </ActionButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </GlassCard>

      {/* Sample Barcodes */}
      <GlassCard variant="subtle" padding="md">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span className="text-sm font-medium text-gray-600">Try these samples</span>
        </div>
        <div className="grid grid-cols-1 gap-2">
          {sampleBarcodes.map((item, index) => (
            <motion.button
              key={item.code}
              onClick={() => onScan(item.code)}
              className="flex items-center justify-between p-3 bg-white/50 hover:bg-white rounded-xl transition-colors group"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Barcode className="w-4 h-4 text-gray-500" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-700">{item.name}</p>
                  <p className="text-xs text-gray-400 font-mono">{item.code}</p>
                </div>
              </div>
              <motion.div
                className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity"
                initial={{ x: -10 }}
                animate={{ x: 0 }}
              >
                <Zap className="w-4 h-4" />
              </motion.div>
            </motion.button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
