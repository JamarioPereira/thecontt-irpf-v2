'use client';

import { useState, useTransition } from 'react';
import { mudarStatusDeclaracao } from '@/app/actions/admin/status';
import { marcarDocsCompletos, marcarDaaPreenchida } from '@/app/actions/admin/checkmarks';

const STATUSES = ['rascunho', 'em_analise', 'aprovada', 'transmitida'] as const;
type Status = (typeof STATUSES)[number];

const STATUS_LABEL: Record<Status, string> = {
  rascunho: 'Rascunho',
  em_analise: 'Em Análise',
  aprovada: 'Aprovada',
  transmitida: 'Transmitida',
};

interface Props {
  declaracaoId: string;
  currentStatus: string;
}

export default function ChangeStatusButton({ declaracaoId, currentStatus }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleStatusChange(novoStatus: string) {
    setError(null);
    startTransition(async () => {
      try {
        await mudarStatusDeclaracao({ declaracaoId, novoStatus });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro ao mudar status');
      }
    });
  }

  function handleCheckmark(action: 'docs' | 'daa', value: boolean) {
    setError(null);
    startTransition(async () => {
      try {
        if (action === 'docs') {
          await marcarDocsCompletos({ declaracaoId, value });
        } else {
          await marcarDaaPreenchida({ declaracaoId, value });
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro ao marcar checkmark');
      }
    });
  }

  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: '0.5rem',
      padding: '1rem',
    }}>
      <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.6rem', color: 'var(--color-text-muted)' }}>
        MUDAR STATUS
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {STATUSES.map((s) => (
          <button
            key={s}
            disabled={isPending || s === currentStatus}
            onClick={() => handleStatusChange(s)}
            style={{
              padding: '0.3rem 0.65rem',
              borderRadius: '0.375rem',
              border: s === currentStatus ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
              background: s === currentStatus ? 'rgba(99,102,241,0.2)' : 'transparent',
              color: s === currentStatus ? 'var(--color-accent)' : 'var(--color-text)',
              cursor: s === currentStatus ? 'default' : 'pointer',
              fontSize: '0.8rem',
              opacity: isPending ? 0.6 : 1,
            }}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--color-text-muted)' }}>
        CHECKMARKS
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <CheckmarkButton label="Docs Completos" onToggle={(v) => handleCheckmark('docs', v)} />
        <CheckmarkButton label="DAA Preenchida" onToggle={(v) => handleCheckmark('daa', v)} />
      </div>

      {error && (
        <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.5rem' }}>{error}</div>
      )}
    </div>
  );
}

function CheckmarkButton({ label, onToggle }: { label: string; onToggle: (v: boolean) => void }) {
  const [value, setValue] = useState(false);

  function toggle() {
    const next = !value;
    setValue(next);
    onToggle(next);
  }

  return (
    <button
      onClick={toggle}
      style={{
        padding: '0.3rem 0.65rem',
        borderRadius: '0.375rem',
        border: `1px solid ${value ? '#22c55e' : 'var(--color-border)'}`,
        background: value ? 'rgba(34,197,94,0.12)' : 'transparent',
        color: value ? '#22c55e' : 'var(--color-text-muted)',
        cursor: 'pointer',
        fontSize: '0.8rem',
      }}
    >
      {value ? '✅' : '⏳'} {label}
    </button>
  );
}
