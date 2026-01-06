'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Check, Scan, Shield, Leaf, AlertTriangle, Heart } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { UserPreferences } from '@/core/types';
import { GlassCard, ActionButton } from '@/components/ui';
import { cn } from '@/lib/utils';

interface OnboardingProps {
  onComplete: () => void;
}

type PreferenceKey = keyof UserPreferences;

interface PreferenceOption {
  key: PreferenceKey;
  label: string;
  description?: string;
}

const STEPS = [
  {
    icon: Shield,
    iconColor: 'text-emerald-600',
    iconBg: 'bg-emerald-100',
    title: 'Religious Dietary Requirements',
    subtitle: 'Select all that apply to you',
    options: [
      { key: 'isHalal' as PreferenceKey, label: 'Halal', description: 'Islamic dietary laws' },
      { key: 'isKosher' as PreferenceKey, label: 'Kosher', description: 'Jewish dietary laws' },
      { key: 'avoidPork' as PreferenceKey, label: 'No Pork', description: 'Avoid pork products' },
      { key: 'avoidAlcohol' as PreferenceKey, label: 'No Alcohol', description: 'Avoid alcoholic ingredients' },
      { key: 'avoidGelatin' as PreferenceKey, label: 'No Gelatin', description: 'Avoid gelatin (animal-derived)' },
    ] as PreferenceOption[],
  },
  {
    icon: Leaf,
    iconColor: 'text-green-600',
    iconBg: 'bg-green-100',
    title: 'Dietary Lifestyle',
    subtitle: 'How do you eat?',
    options: [
      { key: 'isVegan' as PreferenceKey, label: 'Vegan', description: 'No animal products' },
      { key: 'isVegetarian' as PreferenceKey, label: 'Vegetarian', description: 'No meat, fish allowed' },
    ] as PreferenceOption[],
  },
  {
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
    iconBg: 'bg-amber-100',
    title: 'Allergen Alerts',
    subtitle: 'Select allergens you need to avoid',
    options: [
      { key: 'avoidPeanuts' as PreferenceKey, label: 'Peanuts' },
      { key: 'avoidTreeNuts' as PreferenceKey, label: 'Tree Nuts' },
      { key: 'avoidMilk' as PreferenceKey, label: 'Milk/Dairy' },
      { key: 'avoidEggs' as PreferenceKey, label: 'Eggs' },
      { key: 'avoidWheat' as PreferenceKey, label: 'Wheat/Gluten' },
      { key: 'avoidSoy' as PreferenceKey, label: 'Soy' },
      { key: 'avoidFish' as PreferenceKey, label: 'Fish' },
      { key: 'avoidShellfish' as PreferenceKey, label: 'Shellfish' },
      { key: 'avoidSesame' as PreferenceKey, label: 'Sesame' },
    ] as PreferenceOption[],
  },
  {
    icon: Heart,
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-100',
    title: 'Health Conditions',
    subtitle: "We'll flag products that may affect these conditions",
    options: [
      { key: 'hasDiabetes' as PreferenceKey, label: 'Diabetes', description: 'Monitor sugar content' },
      { key: 'hasKidneyDisease' as PreferenceKey, label: 'Kidney Disease', description: 'Monitor sodium & potassium' },
    ] as PreferenceOption[],
  },
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const { preferences, setPreferences, setHasCompletedOnboarding } = useStore();

  const step = STEPS[currentStep];
  const StepIcon = step.icon;
  const isLastStep = currentStep === STEPS.length - 1;
  const isFirstStep = currentStep === 0;

  const handleToggle = (key: PreferenceKey) => {
    setPreferences({ [key]: !preferences[key] });
  };

  const handleNext = () => {
    if (isLastStep) {
      setHasCompletedOnboarding(true);
      onComplete();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (!isFirstStep) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    setHasCompletedOnboarding(true);
    onComplete();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <GlassCard variant="elevated" padding="none" className="overflow-hidden">
          {/* Progress bar */}
          <div className="h-1.5 bg-gray-100">
            <motion.div
              className="h-full gradient-primary"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Header */}
          <div className="p-6 text-center">
            <motion.div
              key={currentStep}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={cn(
                'inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4',
                step.iconBg
              )}
            >
              <StepIcon className={cn('w-8 h-8', step.iconColor)} />
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="text-2xl font-bold text-gray-800">{step.title}</h2>
                <p className="text-gray-500 mt-1">{step.subtitle}</p>
              </motion.div>
            </AnimatePresence>

            {/* Step indicator */}
            <div className="flex justify-center gap-2 mt-4">
              {STEPS.map((_, index) => (
                <motion.div
                  key={index}
                  className={cn(
                    'h-2 rounded-full transition-all',
                    index === currentStep ? 'w-8 gradient-primary' : 'w-2 bg-gray-200'
                  )}
                  layoutId={`step-${index}`}
                />
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="px-6 pb-4 space-y-2 max-h-[40vh] overflow-y-auto scrollbar-hide">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
              >
                {step.options.map((option, index) => (
                  <motion.button
                    key={option.key}
                    onClick={() => handleToggle(option.key)}
                    className={cn(
                      'w-full p-4 rounded-xl border-2 text-left transition-all',
                      preferences[option.key]
                        ? 'border-emerald-500 bg-emerald-50/80'
                        : 'border-gray-100 bg-white/50 hover:border-gray-200 hover:bg-white'
                    )}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-800">{option.label}</span>
                        {option.description && (
                          <p className="text-sm text-gray-500 mt-0.5">
                            {option.description}
                          </p>
                        )}
                      </div>
                      <motion.div
                        className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center transition-all',
                          preferences[option.key]
                            ? 'bg-emerald-500 text-white'
                            : 'bg-gray-100'
                        )}
                        animate={{
                          scale: preferences[option.key] ? [1, 1.2, 1] : 1,
                        }}
                        transition={{ duration: 0.2 }}
                      >
                        {preferences[option.key] && <Check className="w-4 h-4" />}
                      </motion.div>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="p-6 border-t border-gray-100 bg-gray-50/50">
            <div className="flex items-center justify-between">
              <motion.button
                onClick={handleBack}
                disabled={isFirstStep}
                className={cn(
                  'flex items-center gap-1 px-4 py-2 rounded-lg transition-colors',
                  isFirstStep
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-600 hover:bg-gray-200'
                )}
                whileTap={!isFirstStep ? { scale: 0.95 } : {}}
              >
                <ChevronLeft className="w-5 h-5" />
                Back
              </motion.button>

              <button
                onClick={handleSkip}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                Skip Setup
              </button>

              <ActionButton
                onClick={handleNext}
                variant="primary"
                size="md"
                icon={<ChevronRight className="w-5 h-5" />}
                iconPosition="right"
              >
                {isLastStep ? 'Get Started' : 'Next'}
              </ActionButton>
            </div>
          </div>
        </GlassCard>

        {/* Logo at bottom */}
        <motion.div
          className="flex items-center justify-center gap-2 mt-6 text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Scan className="w-5 h-5" />
          <span className="font-medium">PureScan</span>
        </motion.div>
      </motion.div>
    </div>
  );
}
