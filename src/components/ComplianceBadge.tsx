'use client';

import { Check, X, AlertTriangle } from 'lucide-react';
import { ComplianceStatus } from '@/core/types';

interface ComplianceBadgeProps {
  status: ComplianceStatus;
  label: string;
  showIcon?: boolean;
}

export function ComplianceBadge({ status, label, showIcon = true }: ComplianceBadgeProps) {
  const statusConfig = {
    allowed: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      border: 'border-green-200',
      icon: Check,
    },
    avoid: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      border: 'border-red-200',
      icon: X,
    },
    caution: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      border: 'border-yellow-200',
      icon: AlertTriangle,
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${config.bg} ${config.text} ${config.border}`}
    >
      {showIcon && <Icon className="w-4 h-4" />}
      {label}
    </span>
  );
}

interface ComplianceStatusCardProps {
  title: string;
  status: ComplianceStatus;
  description?: string;
}

export function ComplianceStatusCard({ title, status, description }: ComplianceStatusCardProps) {
  const statusConfig = {
    allowed: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      icon: Check,
      iconBg: 'bg-green-500',
      title: 'text-green-800',
    },
    avoid: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: X,
      iconBg: 'bg-red-500',
      title: 'text-red-800',
    },
    caution: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      icon: AlertTriangle,
      iconBg: 'bg-yellow-500',
      title: 'text-yellow-800',
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className={`p-4 rounded-xl border ${config.bg} ${config.border}`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-full ${config.iconBg}`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div>
          <h4 className={`font-semibold ${config.title}`}>{title}</h4>
          {description && (
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
