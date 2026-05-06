import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export function FormField({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5', className)} {...props} />;
}

export function FormLabel({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn('text-sm font-medium', className)}
      style={{ color: 'var(--color-text)' }}
      {...props}
    />
  );
}

export function FormDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-xs', className)} style={{ color: 'var(--color-text-muted)' }} {...props} />;
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs" style={{ color: 'var(--color-danger)' }}>{message}</p>;
}
