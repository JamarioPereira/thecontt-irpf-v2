'use client';

import { useState, useTransition } from 'react';
import { analisarRiscos } from '@/app/actions/admin/analisar';
import { formatDateTime } from '@/lib/utils/formatters';

const RISCO_COLOR: Record<string, string> = {
  verde: '#22c55e',
  amarelo: '#f59e0b',
  vermelho: '#ef4444',
  info: 'var(--color-accent)',
};

const RISCO_LABEL: Record<string, string> = {
  verde: 'SEM RISCO',
  amarelo: 'ATENÇÃO',
  vermelho: 'CRÍTICO',
  info: 'INFO',
};

interface Regra {
  id: string;
  regraCodigo: string;
  severidade: string;
  mensagem: string;
}

interface Analise {
  riscoGeral: string;
  executadoEm: Date;
  tempoExecucaoMs: number;
  regras?: Regra[];
}

interface Props {
  declaracaoId: string;
  analise: Analise | null;
}

export default function PainelAnalise({ declaracaoId, analise: initialAnalise }: Props) {
  const [isPending, startTransition] = useTransition();
  const [analise, setAnalise] = useState(initialAnalise);
  const [error, setError] = useState<string | null>(null);

  function handleAnalisar() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await analisarRiscos({ declaracaoId });
        // After revalidatePath, the page re-renders with fresh data from DB.
        // Optimistically show the result immediately.
        setAnalise({
          riscoGeral: res.riscoGeral,
          executadoEm: new Date(),
          tempoExecucaoMs: res.tempoMs,
          regras: res.regras.map((r, i) => ({
            id: String(i),
            regraCodigo: r.codigo,
            severidade: r.severidade,
            mensagem: r.mensagem,
          })),
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro na análise');
      }
    });
  }

  const riscoColor = analise ? (RISCO_COLOR[analise.riscoGeral] ?? 'var(--color-text-muted)') : undefined;
  const alertas = analise?.regras?.filter((r) => r.severidade !== 'verde') ?? [];

  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: '0.5rem',
      padding: '1rem',
    }}>
      <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.6rem', color: 'var(--color-text-muted)' }}>
        ANÁLISE DE RISCO
      </div>

      {analise && (
        <div style={{ marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.2rem' }}>
            <span style={{ fontSize: '1.3rem', fontWeight: 700, color: riscoColor }}>
              {RISCO_LABEL[analise.riscoGeral] ?? analise.riscoGeral.toUpperCase()}
            </span>
            {alertas.length > 0 && (
              <span style={{ fontSize: '0.8rem', color: riscoColor }}>
                {alertas.length} alerta{alertas.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
            {formatDateTime(analise.executadoEm)} · {analise.tempoExecucaoMs}ms
          </div>

          {analise.regras && analise.regras.length > 0 && (
            <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              {analise.regras.map((r) => {
                const c = RISCO_COLOR[r.severidade] ?? 'var(--color-text-muted)';
                if (r.severidade === 'verde') return null;
                return (
                  <div key={r.id} style={{
                    borderLeft: `2px solid ${c}`,
                    paddingLeft: '0.5rem',
                    fontSize: '0.78rem',
                  }}>
                    <span style={{ color: c, fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase' }}>
                      {r.severidade}
                    </span>{' '}
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.7rem' }}>
                      {r.regraCodigo}
                    </span>
                    <div style={{ marginTop: '0.1rem' }}>{r.mensagem}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!analise && (
        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '0.6rem' }}>
          Nenhuma análise executada.
        </div>
      )}

      <button
        onClick={handleAnalisar}
        disabled={isPending}
        style={{
          padding: '0.4rem 0.85rem',
          borderRadius: '0.375rem',
          border: '1px solid var(--color-accent)',
          background: 'rgba(99,102,241,0.15)',
          color: 'var(--color-accent)',
          cursor: isPending ? 'wait' : 'pointer',
          fontSize: '0.8rem',
          fontWeight: 600,
          opacity: isPending ? 0.7 : 1,
        }}
      >
        {isPending ? 'Analisando...' : analise ? 'Re-analisar' : 'Analisar Riscos'}
      </button>

      {error && (
        <div style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.4rem' }}>{error}</div>
      )}
    </div>
  );
}
