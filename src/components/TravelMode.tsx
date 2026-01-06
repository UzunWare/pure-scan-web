'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, MapPin, Globe, ChevronDown, Check, AlertTriangle, RefreshCw } from 'lucide-react';
import { GlassCard, ActionButton } from '@/components/ui';
import { useLocation } from '@/contexts/LocationContext';
import { TravelLocation } from '@/core/types';
import { COUNTRY_NAMES, getRegionRule } from '@/core/RegionRules';
import { cn } from '@/lib/utils';

const AVAILABLE_DESTINATIONS: TravelLocation[] = [
  { countryCode: 'US', countryName: 'United States' },
  { countryCode: 'UK', countryName: 'United Kingdom' },
  { countryCode: 'EU', countryName: 'European Union' },
  { countryCode: 'MY', countryName: 'Malaysia' },
  { countryCode: 'ID', countryName: 'Indonesia' },
  { countryCode: 'AE', countryName: 'UAE' },
  { countryCode: 'SA', countryName: 'Saudi Arabia' },
  { countryCode: 'JP', countryName: 'Japan' },
  { countryCode: 'IN', countryName: 'India' },
  { countryCode: 'AU', countryName: 'Australia' },
  { countryCode: 'CA', countryName: 'Canada' },
];

export function TravelModeSection() {
  const {
    currentLocation,
    travelMode,
    travelDestination,
    setTravelMode,
    setTravelDestination,
    detectLocation,
    isLoading,
  } = useLocation();

  const [showDestinations, setShowDestinations] = useState(false);

  const activeLocation = travelMode && travelDestination ? travelDestination : currentLocation;
  const regionRule = activeLocation ? getRegionRule(activeLocation.countryCode) : null;

  const handleSelectDestination = (destination: TravelLocation) => {
    setTravelDestination(destination);
    setShowDestinations(false);
  };

  return (
    <GlassCard variant="elevated" padding="none" className="overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center gap-3">
        <div className="p-2 bg-blue-100 rounded-xl">
          <Plane className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <h2 className="font-semibold text-gray-800">Travel Mode</h2>
          <p className="text-xs text-gray-500">Get region-specific safety warnings</p>
        </div>
        <motion.button
          onClick={() => setTravelMode(!travelMode)}
          className={cn(
            'relative w-14 h-8 rounded-full transition-colors',
            travelMode ? 'bg-blue-500' : 'bg-gray-200'
          )}
          whileTap={{ scale: 0.95 }}
        >
          <motion.div
            className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center"
            animate={{ left: travelMode ? '1.75rem' : '0.25rem' }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            {travelMode && <Plane className="w-3 h-3 text-blue-500" />}
          </motion.div>
        </motion.button>
      </div>

      {/* Current Location */}
      <div className="p-4 bg-gray-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MapPin className="w-5 h-5 text-gray-400" />
          <div>
            <p className="text-xs text-gray-500">Your Location</p>
            <p className="font-medium text-gray-700">
              {isLoading ? 'Detecting...' : currentLocation?.countryName || 'Unknown'}
            </p>
          </div>
        </div>
        <button
          onClick={detectLocation}
          disabled={isLoading}
          className="p-2 rounded-lg hover:bg-white transition-colors"
        >
          <RefreshCw className={cn('w-4 h-4 text-gray-400', isLoading && 'animate-spin')} />
        </button>
      </div>

      {/* Travel Destination */}
      <AnimatePresence>
        {travelMode && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 border-t border-gray-100">
              <p className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Traveling to
              </p>

              <button
                onClick={() => setShowDestinations(!showDestinations)}
                className="w-full p-3 bg-white rounded-xl border border-gray-200 flex items-center justify-between hover:border-blue-300 transition-colors"
              >
                <span className="font-medium text-gray-800">
                  {travelDestination?.countryName || 'Select destination'}
                </span>
                <ChevronDown className={cn(
                  'w-5 h-5 text-gray-400 transition-transform',
                  showDestinations && 'rotate-180'
                )} />
              </button>

              {/* Destination Picker */}
              <AnimatePresence>
                {showDestinations && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-gray-200 bg-white"
                  >
                    {AVAILABLE_DESTINATIONS.map((destination) => (
                      <button
                        key={destination.countryCode}
                        onClick={() => handleSelectDestination(destination)}
                        className={cn(
                          'w-full p-3 flex items-center justify-between hover:bg-gray-50 transition-colors',
                          travelDestination?.countryCode === destination.countryCode && 'bg-blue-50'
                        )}
                      >
                        <span className="text-gray-700">{destination.countryName}</span>
                        {travelDestination?.countryCode === destination.countryCode && (
                          <Check className="w-4 h-4 text-blue-500" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Region Info */}
            {regionRule && travelDestination && (
              <div className="p-4 bg-amber-50 border-t border-amber-100">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-800 mb-2">
                      Region-specific information for {travelDestination.countryName}
                    </p>
                    <ul className="text-sm text-amber-700 space-y-1">
                      {regionRule.bannedAdditives.length > 0 && (
                        <li>
                          <span className="font-medium">{regionRule.bannedAdditives.length}</span> additives banned
                        </li>
                      )}
                      {regionRule.restrictedAdditives.length > 0 && (
                        <li>
                          <span className="font-medium">{regionRule.restrictedAdditives.length}</span> additives restricted
                        </li>
                      )}
                      {regionRule.localHalalCertifications.length > 0 && (
                        <li>
                          Local halal certifications: {regionRule.localHalalCertifications.slice(0, 2).join(', ')}
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
