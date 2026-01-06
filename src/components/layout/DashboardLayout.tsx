'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Scan, History, Settings, User, ChevronLeft, LogOut, LogIn } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
  badge?: number;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  historyCount?: number;
}

export function DashboardLayout({ children, historyCount = 0 }: DashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuthStore();
  const [isMobile, setIsMobile] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const navItems: NavItem[] = [
    { icon: Scan, label: 'Scan', href: '/scan' },
    { icon: History, label: 'History', href: '/history', badge: historyCount > 0 ? historyCount : undefined },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  const isActive = (href: string) => {
    if (href === '/scan') {
      return pathname === '/scan' || pathname.startsWith('/product');
    }
    return pathname === href || pathname.startsWith(href);
  };

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      toast.success('Signed out successfully');
      router.push('/login');
      router.refresh();
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  const userDisplayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guest User';
  const userEmail = user?.email;

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 glass-elevated fixed left-4 top-4 bottom-4 rounded-2xl z-40">
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <motion.div
              className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Scan className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h1 className="text-lg font-bold text-gray-800">PureScan</h1>
              <p className="text-xs text-gray-500">Food Compliance</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={isActive(item.href)}
              onClick={() => router.push(item.href)}
            />
          ))}
        </nav>

        {/* Footer - User Section */}
        <div className="p-4 border-t border-white/10 relative">
          <motion.button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/50 transition-colors"
            whileTap={{ scale: 0.98 }}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">{userDisplayName}</p>
              {userEmail && (
                <p className="text-xs text-gray-500 truncate">{userEmail}</p>
              )}
            </div>
          </motion.button>

          {/* User Menu Dropdown */}
          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden"
              >
                {user ? (
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Sign Out</span>
                  </button>
                ) : (
                  <button
                    onClick={() => router.push('/login')}
                    className="w-full flex items-center gap-3 px-4 py-3 text-emerald-600 hover:bg-emerald-50 transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    <span className="text-sm font-medium">Sign In</span>
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 glass-elevated px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 gradient-primary rounded-xl flex items-center justify-center">
            <Scan className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-800">PureScan</span>
        </div>
        <div className="flex items-center gap-2">
          {pathname.startsWith('/product') && (
            <button
              onClick={() => router.push('/scan')}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
          )}
          {user ? (
            <button
              onClick={handleSignOut}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
            >
              <LogOut className="w-5 h-5 text-gray-500" />
            </button>
          ) : (
            <button
              onClick={() => router.push('/login')}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
            >
              <LogIn className="w-5 h-5 text-gray-500" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className={cn(
        'flex-1 min-h-screen',
        'md:ml-72 md:pr-4 md:py-4',
        'pt-16 pb-24 px-4 md:pb-4'
      )}>
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-elevated border-t border-white/20">
        <div className="flex items-center justify-around py-2 pb-safe">
          {navItems.map((item) => (
            <MobileNavButton
              key={item.href}
              item={item}
              isActive={isActive(item.href)}
              onClick={() => router.push(item.href)}
            />
          ))}
        </div>
      </nav>
    </div>
  );
}

function NavLink({
  item,
  isActive,
  onClick,
}: {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;

  return (
    <motion.button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 relative',
        isActive
          ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-700'
          : 'text-gray-600 hover:bg-white/50 hover:text-gray-800'
      )}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className={cn(
        'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
        isActive ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white' : 'bg-gray-100'
      )}>
        <Icon className="w-4 h-4" />
      </div>
      <span>{item.label}</span>
      {item.badge !== undefined && (
        <motion.span
          className="absolute right-4 px-2 py-0.5 text-xs font-semibold bg-emerald-500 text-white rounded-full"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          {item.badge > 99 ? '99+' : item.badge}
        </motion.span>
      )}
      {isActive && (
        <motion.div
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-emerald-500 to-teal-600 rounded-full"
          layoutId="sidebar-indicator"
        />
      )}
    </motion.button>
  );
}

function MobileNavButton({
  item,
  isActive,
  onClick,
}: {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;

  return (
    <motion.button
      onClick={onClick}
      className="relative flex flex-col items-center gap-1 px-6 py-2"
      whileTap={{ scale: 0.9 }}
    >
      <div className={cn(
        'relative p-2 rounded-xl transition-colors',
        isActive && 'bg-gradient-to-br from-emerald-500 to-teal-600'
      )}>
        <Icon className={cn('w-5 h-5', isActive ? 'text-white' : 'text-gray-500')} />
        {item.badge !== undefined && (
          <motion.span
            className="absolute -top-1 -right-1 w-4 h-4 text-[10px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          >
            {item.badge > 9 ? '9+' : item.badge}
          </motion.span>
        )}
      </div>
      <span className={cn(
        'text-xs font-medium transition-colors',
        isActive ? 'text-emerald-600' : 'text-gray-500'
      )}>
        {item.label}
      </span>
    </motion.button>
  );
}
