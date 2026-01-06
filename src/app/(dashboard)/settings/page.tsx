'use client';

import { motion } from 'framer-motion';
import { Settings, RefreshCw, Shield, Heart, Leaf, AlertTriangle, Stethoscope } from 'lucide-react';
import { toast } from 'sonner';
import { GlassCard, ActionButton } from '@/components/ui';
import { TravelModeSection } from '@/components/TravelMode';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function SettingsPage() {
  const { preferences, setPreferences, resetPreferences } = useStore();

  const handleReset = () => {
    resetPreferences();
    toast.success('Preferences reset to defaults');
  };

  return (
    <motion.div
      className="max-w-2xl mx-auto space-y-6 pb-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="text-center py-6">
        <motion.div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary mb-4 shadow-lg shadow-emerald-500/30"
          whileHover={{ scale: 1.05, rotate: 10 }}
        >
          <Settings className="w-8 h-8 text-white" />
        </motion.div>
        <h1 className="text-2xl font-bold text-gray-800">Dietary Preferences</h1>
        <p className="text-gray-500 mt-1">Customize your food compliance settings</p>
      </motion.div>

      {/* Travel Mode */}
      <motion.div variants={itemVariants}>
        <TravelModeSection />
      </motion.div>

      {/* Religious Preferences */}
      <motion.div variants={itemVariants}>
        <GlassCard variant="elevated" padding="none" className="overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <div className="p-2 bg-emerald-100 rounded-xl">
              <Shield className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Religious</h2>
              <p className="text-xs text-gray-500">Dietary restrictions based on faith</p>
            </div>
          </div>
          <div className="divide-y divide-gray-50">
            <PreferenceToggle
              label="Halal"
              description="Avoid non-halal meat and alcohol"
              value={preferences.isHalal}
              onChange={(v) => setPreferences({ isHalal: v })}
            />
            <PreferenceToggle
              label="Kosher"
              description="Follow Jewish dietary laws"
              value={preferences.isKosher}
              onChange={(v) => setPreferences({ isKosher: v })}
            />
            <PreferenceToggle
              label="No Pork"
              description="Avoid pork and pork-derived ingredients"
              value={preferences.avoidPork}
              onChange={(v) => setPreferences({ avoidPork: v })}
            />
            <PreferenceToggle
              label="No Alcohol"
              description="Avoid alcohol and alcohol-derived ingredients"
              value={preferences.avoidAlcohol}
              onChange={(v) => setPreferences({ avoidAlcohol: v })}
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* Lifestyle Preferences */}
      <motion.div variants={itemVariants}>
        <GlassCard variant="elevated" padding="none" className="overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-xl">
              <Leaf className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Lifestyle</h2>
              <p className="text-xs text-gray-500">Plant-based dietary preferences</p>
            </div>
          </div>
          <div className="divide-y divide-gray-50">
            <PreferenceToggle
              label="Vegan"
              description="No animal products of any kind"
              value={preferences.isVegan}
              onChange={(v) => setPreferences({ isVegan: v })}
            />
            <PreferenceToggle
              label="Vegetarian"
              description="No meat, but dairy and eggs allowed"
              value={preferences.isVegetarian}
              onChange={(v) => setPreferences({ isVegetarian: v })}
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* Allergens */}
      <motion.div variants={itemVariants}>
        <GlassCard variant="elevated" padding="none" className="overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Allergens</h2>
              <p className="text-xs text-gray-500">Get alerts for these ingredients</p>
            </div>
          </div>
          <div className="divide-y divide-gray-50">
            <PreferenceToggle
              label="Peanuts"
              description="Alert for peanut-containing products"
              value={preferences.avoidPeanuts}
              onChange={(v) => setPreferences({ avoidPeanuts: v })}
            />
            <PreferenceToggle
              label="Tree Nuts"
              description="Almonds, cashews, walnuts, etc."
              value={preferences.avoidTreeNuts}
              onChange={(v) => setPreferences({ avoidTreeNuts: v })}
            />
            <PreferenceToggle
              label="Milk/Dairy"
              description="All dairy products"
              value={preferences.avoidMilk}
              onChange={(v) => setPreferences({ avoidMilk: v })}
            />
            <PreferenceToggle
              label="Eggs"
              description="Eggs and egg-derived ingredients"
              value={preferences.avoidEggs}
              onChange={(v) => setPreferences({ avoidEggs: v })}
            />
            <PreferenceToggle
              label="Wheat/Gluten"
              description="Gluten-containing grains"
              value={preferences.avoidWheat}
              onChange={(v) => setPreferences({ avoidWheat: v })}
            />
            <PreferenceToggle
              label="Soy"
              description="Soybeans and soy products"
              value={preferences.avoidSoy}
              onChange={(v) => setPreferences({ avoidSoy: v })}
            />
            <PreferenceToggle
              label="Fish"
              description="All fish and fish-derived ingredients"
              value={preferences.avoidFish}
              onChange={(v) => setPreferences({ avoidFish: v })}
            />
            <PreferenceToggle
              label="Shellfish"
              description="Shrimp, crab, lobster, etc."
              value={preferences.avoidShellfish}
              onChange={(v) => setPreferences({ avoidShellfish: v })}
            />
            <PreferenceToggle
              label="Sesame"
              description="Sesame seeds and sesame oil"
              value={preferences.avoidSesame}
              onChange={(v) => setPreferences({ avoidSesame: v })}
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* Medical Conditions */}
      <motion.div variants={itemVariants}>
        <GlassCard variant="elevated" padding="none" className="overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-xl">
              <Stethoscope className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Medical Conditions</h2>
              <p className="text-xs text-gray-500">Health-related dietary restrictions</p>
            </div>
          </div>
          <div className="divide-y divide-gray-50">
            <PreferenceToggle
              label="Diabetes"
              description="Alert for high-sugar products"
              value={preferences.hasDiabetes}
              onChange={(v) => setPreferences({ hasDiabetes: v })}
            />
            <PreferenceToggle
              label="Kidney Disease"
              description="Monitor sodium and potassium"
              value={preferences.hasKidneyDisease}
              onChange={(v) => setPreferences({ hasKidneyDisease: v })}
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* Reset Button */}
      <motion.div variants={itemVariants}>
        <ActionButton
          variant="danger"
          size="lg"
          className="w-full"
          onClick={handleReset}
          icon={<RefreshCw className="w-5 h-5" />}
        >
          Reset All Preferences
        </ActionButton>
      </motion.div>
    </motion.div>
  );
}

function PreferenceToggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <motion.div
      className="flex items-center justify-between p-4 hover:bg-gray-50/50 transition-colors"
      whileTap={{ scale: 0.99 }}
    >
      <div className="flex-1 min-w-0 pr-4">
        <span className="font-medium text-gray-800">{label}</span>
        <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      </div>
      <motion.button
        onClick={() => onChange(!value)}
        className={cn(
          'relative w-12 h-7 rounded-full transition-colors flex-shrink-0',
          value ? 'bg-emerald-500' : 'bg-gray-200'
        )}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
          initial={false}
          animate={{
            left: value ? '1.5rem' : '0.25rem',
          }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </motion.button>
    </motion.div>
  );
}
