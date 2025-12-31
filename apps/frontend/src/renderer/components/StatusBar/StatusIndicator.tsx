/**
 * Status Indicator - Color-coded status dot with label
 *
 * Used in the StatusBar to show auth status, connectivity, etc.
 */

import React from 'react';
import { cn } from '@/lib/utils';

type StatusVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface StatusIndicatorProps {
  label: string;
  variant: StatusVariant;
  pulse?: boolean;
  onClick?: () => void;
  className?: string;
}

const variantStyles: Record<StatusVariant, { dot: string; text: string }> = {
  success: {
    dot: 'bg-green-500',
    text: 'text-green-600 dark:text-green-400'
  },
  warning: {
    dot: 'bg-yellow-500',
    text: 'text-yellow-600 dark:text-yellow-400'
  },
  error: {
    dot: 'bg-red-500',
    text: 'text-red-600 dark:text-red-400'
  },
  info: {
    dot: 'bg-blue-500',
    text: 'text-blue-600 dark:text-blue-400'
  },
  neutral: {
    dot: 'bg-gray-400',
    text: 'text-muted-foreground'
  }
};

export function StatusIndicator({
  label,
  variant,
  pulse = false,
  onClick,
  className
}: StatusIndicatorProps) {
  const styles = variantStyles[variant];
  const isClickable = Boolean(onClick);

  const content = (
    <>
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping',
              styles.dot
            )}
          />
        )}
        <span
          className={cn(
            'relative inline-flex h-2 w-2 rounded-full',
            styles.dot
          )}
        />
      </span>
      <span className={cn('text-xs font-medium', styles.text)}>{label}</span>
    </>
  );

  if (isClickable) {
    return (
      <button
        onClick={onClick}
        className={cn(
          'flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors',
          'hover:bg-muted/50 cursor-pointer',
          className
        )}
        type="button"
      >
        {content}
      </button>
    );
  }

  return (
    <div className={cn('flex items-center gap-1.5 px-2 py-1', className)}>
      {content}
    </div>
  );
}
