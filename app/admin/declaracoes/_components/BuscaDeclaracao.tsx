'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function BuscaDeclaracao() {
  const router = useRouter();
  const sp = useSearchParams();
  const [value, setValue] = useState(sp.get('q') ?? '');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(sp.toString());
    if (value.trim()) {
      params.set('q', value.trim());
    } else {
      params.delete('q');
    }
    params.delete('page');
    router.push(`/admin/declaracoes?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.4rem' }}>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Buscar por nome..."
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '0.375rem',
          padding: '0.35rem 0.75rem',
          color: 'var(--color-text)',
          fontSize: '0.875rem',
          outline: 'none',
          width: '220px',
        }}
      />
      <button
        type="submit"
        style={{
          background: 'var(--color-accent)',
          color: '#fff',
          border: 'none',
          borderRadius: '0.375rem',
          padding: '0.35rem 0.8rem',
          fontSize: '0.875rem',
          cursor: 'pointer',
        }}
      >
        Buscar
      </button>
    </form>
  );
}
