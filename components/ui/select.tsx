import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => (
    <div className="w-full">
      <select
        ref={ref}
        className={cn(
          'w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2',
          error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border)] focus:ring-[var(--color-accent)]',
          className
        )}
        style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs" style={{ color: 'var(--color-danger)' }}>{error}</p>}
    </div>
  )
);
Select.displayName = 'Select';
