import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <div className="w-full">
      <input
        ref={ref}
        className={cn(
          'w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2',
          error
            ? 'border-[var(--color-danger)] focus:ring-[var(--color-danger)]'
            : 'border-[var(--color-border)] focus:ring-[var(--color-accent)]',
          className
        )}
        style={{
          background: 'var(--color-surface)',
          color: 'var(--color-text)',
        }}
        {...props}
      />
      {error && <p className="mt-1 text-xs" style={{ color: 'var(--color-danger)' }}>{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';
