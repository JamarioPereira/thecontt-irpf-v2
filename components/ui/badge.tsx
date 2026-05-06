import * as React from 'react';
import { cn } from '@/lib/utils/cn';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

const variants: Record<BadgeVariant, { bg: string; color: string }> = {
  default: { bg: 'rgba(99,102,241,0.15)', color: 'var(--color-accent)' },
  success: { bg: 'rgba(34,197,94,0.15)', color: 'var(--color-success)' },
  warning: { bg: 'rgba(245,158,11,0.15)', color: 'var(--color-warning)' },
  danger: { bg: 'rgba(239,68,68,0.15)', color: 'var(--color-danger)' },
  info: { bg: 'rgba(255,255,255,0.08)', color: 'var(--color-text-muted)' },
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = 'default', className, style, ...props }: BadgeProps) {
  const v = variants[variant];
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', className)}
      style={{ background: v.bg, color: v.color, ...style }}
      {...props}
    />
  );
}
