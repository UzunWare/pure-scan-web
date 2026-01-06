'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { TravelLocation } from '@/core/types';
import { COUNTRY_NAMES } from '@/core/RegionRules';

interface LocationContextType {
  currentLocation: TravelLocation | null;
  isLoading: boolean;
  error: string | null;
  travelMode: boolean;
  travelDestination: TravelLocation | null;
  setTravelMode: (enabled: boolean) => void;
  setTravelDestination: (location: TravelLocation | null) => void;
  detectLocation: () => Promise<void>;
  getActiveLocation: () => TravelLocation | null;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [currentLocation, setCurrentLocation] = useState<TravelLocation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [travelMode, setTravelModeState] = useState(false);
  const [travelDestination, setTravelDestinationState] = useState<TravelLocation | null>(null);

  // Load saved settings from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTravelMode = localStorage.getItem('purescan-travel-mode');
      const savedDestination = localStorage.getItem('purescan-travel-destination');

      if (savedTravelMode === 'true') {
        setTravelModeState(true);
      }

      if (savedDestination) {
        try {
          setTravelDestinationState(JSON.parse(savedDestination));
        } catch (e) {
          console.error('Failed to parse saved destination');
        }
      }
    }
  }, []);

  // Auto-detect location on mount
  useEffect(() => {
    detectLocation();
  }, []);

  const detectLocation = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Try to detect country via IP geolocation API
      const response = await fetch('https://ipapi.co/json/');

      if (!response.ok) {
        throw new Error('Failed to detect location');
      }

      const data = await response.json();

      const location: TravelLocation = {
        countryCode: data.country_code || 'US',
        countryName: data.country_name || COUNTRY_NAMES[data.country_code] || 'Unknown',
        region: data.region || undefined,
      };

      setCurrentLocation(location);
    } catch (err) {
      console.error('Location detection error:', err);
      // Default to US if detection fails
      setCurrentLocation({
        countryCode: 'US',
        countryName: 'United States',
      });
      setError('Could not detect location. Defaulting to US.');
    } finally {
      setIsLoading(false);
    }
  };

  const setTravelMode = (enabled: boolean) => {
    setTravelModeState(enabled);
    if (typeof window !== 'undefined') {
      localStorage.setItem('purescan-travel-mode', String(enabled));
    }
  };

  const setTravelDestination = (location: TravelLocation | null) => {
    setTravelDestinationState(location);
    if (typeof window !== 'undefined') {
      if (location) {
        localStorage.setItem('purescan-travel-destination', JSON.stringify(location));
      } else {
        localStorage.removeItem('purescan-travel-destination');
      }
    }
  };

  // Get the active location (travel destination if in travel mode, otherwise current location)
  const getActiveLocation = (): TravelLocation | null => {
    if (travelMode && travelDestination) {
      return travelDestination;
    }
    return currentLocation;
  };

  return (
    <LocationContext.Provider
      value={{
        currentLocation,
        isLoading,
        error,
        travelMode,
        travelDestination,
        setTravelMode,
        setTravelDestination,
        detectLocation,
        getActiveLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
