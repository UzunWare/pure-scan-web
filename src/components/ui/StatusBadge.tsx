'use client';

import { motion } from 'framer-motion';
import { Check, X, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ComplianceStatus } from '@/core/types';

interface StatusBadgeProps {
  status: ComplianceStatus | 'info';
  label: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const statusConfig = {
  allowed: {
    bg: 'bg-emerald-100/80',
    text: 'text-emerald-700',
    border: 'border-emerald-200/50',
    icon: Check,
    iconColor: 'text-emerald-600',
  },
  avoid: {
    bg: 'bg-red-100/80',
    text: 'text-red-700',
    border: 'border-red-200/50',
    icon: X,
    iconColor: 'text-red-600',
  },
  caution: {
    bg: 'bg-amber-100/80',
    text: 'text-amber-700',
    border: 'border-amber-200/50',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  info: {
    bg: 'bg-blue-100/80',
    text: 'text-blue-700',
    border: 'border-blue-200/50',
    icon: Info,
    iconColor: 'text-blue-600',
  },
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-3 py-1.5 text-sm gap-1.5',
  lg: 'px-4 py-2 text-base gap-2',
};

const iconSizes = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

export function StatusBadge({
  status,
  label,
  showIcon = true,
  size = 'md',
  animated = true,
}: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  const Component = animated ? motion.span : 'span';
  const animationProps = animated
    ? {
        initial: { opacity: 0, scale: 0.9 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 0.2 },
      }
    : {};

  return (
    <Component
      className={cn(
        'inline-flex items-center rounded-full font-medium border backdrop-blur-sm',
        config.bg,
        config.text,
        config.border,
        sizeStyles[size]
      )}
      {...animationProps}
    >
      {showIcon && <Icon className={cn(iconSizes[size], config.iconColor)} />}
      {label}
    </Component>
  );
}

interface StatusCardProps {
  title: string;
  status: ComplianceStatus;
  description?: string;
}

export function StatusCard({ title, status, description }: StatusCardProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <motion.div
      className={cn(
        'p-4 rounded-xl border backdrop-blur-sm',
        config.bg,
        config.border
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start gap-3">
        <div className={cn('p-2 rounded-full bg-white/50', config.iconColor)}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <h4 className={cn('font-semibold', config.text)}>{title}</h4>
          {description && (
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
