'use client';
import * as React from 'react';
import { cn } from '@/lib/utils/cn';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export function Dialog({ open, onClose, children, className }: DialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        className={cn('relative z-10 rounded-xl border p-6 shadow-2xl w-full max-w-lg mx-4', className)}
        style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
      >
        {children}
      </div>
    </div>
  );
}

export function DialogTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>{children}</h2>;
}
