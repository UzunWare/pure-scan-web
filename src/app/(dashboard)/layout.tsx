'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout';
import { Onboarding } from '@/components/Onboarding';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { LocationProvider } from '@/contexts/LocationContext';
import { useStore } from '@/store/useStore';
import { Toaster } from 'sonner';

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { hasCompletedOnboarding, scanHistory } = useStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  // Show onboarding if not completed
  if (!hasCompletedOnboarding) {
    return (
      <AuthProvider>
        <Onboarding onComplete={() => router.push('/scan')} />
        <Toaster position="top-center" richColors closeButton />
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <LocationProvider>
        <DashboardLayout historyCount={scanHistory.length}>
          {children}
        </DashboardLayout>
        <Toaster position="top-center" richColors closeButton />
      </LocationProvider>
    </AuthProvider>
  );
}
