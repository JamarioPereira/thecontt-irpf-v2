'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const STATUSES = [
  { value: '', label: 'Todos' },
  { value: 'rascunho', label: 'Rascunho' },
  { value: 'em_analise', label: 'Em Análise' },
  { value: 'aprovada', label: 'Aprovada' },
  { value: 'transmitida', label: 'Transmitida' },
];

interface Props {
  counts: Record<string, number>;
  activeStatus?: string;
}

export default function FiltrosDeclaracao({ counts, activeStatus }: Props) {
  const router = useRouter();
  const sp = useSearchParams();

  function navigate(status: string) {
    const params = new URLSearchParams(sp.toString());
    if (status) {
      params.set('status', status);
    } else {
      params.delete('status');
    }
    params.delete('page');
    router.push(`/admin/declaracoes?${params.toString()}`);
  }

  return (
    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
      {STATUSES.map(({ value, label }) => {
        const isActive = (activeStatus ?? '') === value;
        const count = value ? (counts[value] ?? 0) : Object.values(counts).reduce((a, b) => a + b, 0);
        return (
          <button
            key={value}
            onClick={() => navigate(value)}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '9999px',
              border: isActive ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
              background: isActive ? 'rgba(99,102,241,0.15)' : 'var(--color-surface)',
              color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
              fontSize: '0.8rem',
              cursor: 'pointer',
              fontWeight: isActive ? 600 : 400,
            }}
          >
            {label} ({count})
          </button>
        );
      })}
    </div>
  );
}
