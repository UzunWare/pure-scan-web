// PureScan Global State Store (Zustand)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserPreferences, Product, ComplianceReport, ScanResult } from '@/core/types';

interface PureScanState {
  // User preferences
  preferences: UserPreferences;
  setPreferences: (prefs: Partial<UserPreferences>) => void;
  resetPreferences: () => void;

  // Scan history
  scanHistory: ScanResult[];
  addScan: (result: ScanResult) => void;
  clearHistory: () => void;

  // Current scan
  currentProduct: Product | null;
  currentReport: ComplianceReport | null;
  setCurrentScan: (product: Product | null, report: ComplianceReport | null) => void;

  // UI state
  isScanning: boolean;
  setIsScanning: (scanning: boolean) => void;
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (completed: boolean) => void;
}

const defaultPreferences: UserPreferences = {
  isHalal: false,
  isKosher: false,
  isVegetarian: false,
  isVegan: false,
  avoidPeanuts: false,
  avoidTreeNuts: false,
  avoidMilk: false,
  avoidEggs: false,
  avoidWheat: false,
  avoidSoy: false,
  avoidFish: false,
  avoidShellfish: false,
  avoidSesame: false,
  hasDiabetes: false,
  hasKidneyDisease: false,
  avoidAlcohol: false,
  avoidPork: false,
  avoidGelatin: false,
};

export const useStore = create<PureScanState>()(
  persist(
    (set) => ({
      // Preferences
      preferences: defaultPreferences,
      setPreferences: (prefs) =>
        set((state) => ({
          preferences: { ...state.preferences, ...prefs },
        })),
      resetPreferences: () => set({ preferences: defaultPreferences }),

      // Scan history
      scanHistory: [],
      addScan: (result) =>
        set((state) => ({
          scanHistory: [result, ...state.scanHistory].slice(0, 50), // Keep last 50
        })),
      clearHistory: () => set({ scanHistory: [] }),

      // Current scan
      currentProduct: null,
      currentReport: null,
      setCurrentScan: (product, report) =>
        set({ currentProduct: product, currentReport: report }),

      // UI state
      isScanning: false,
      setIsScanning: (scanning) => set({ isScanning: scanning }),
      hasCompletedOnboarding: false,
      setHasCompletedOnboarding: (completed) =>
        set({ hasCompletedOnboarding: completed }),
    }),
    {
      name: 'purescan-storage',
      partialize: (state) => ({
        preferences: state.preferences,
        scanHistory: state.scanHistory,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
      }),
    }
  )
);
