'use client';

import { useState, useTransition } from 'react';
import { processarLgpd } from '@/app/actions/admin/lgpd';

interface Props {
  solicitacaoId: string;
  clienteId: string;
  tipo: 'exclusao' | 'retificacao' | 'portabilidade' | 'restricao';
}

export default function ProcessarLgpdButton({ solicitacaoId, clienteId, tipo }: Props) {
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isExclusao = tipo === 'exclusao';

  function handleClick() {
    if (isExclusao) {
      const ok = window.confirm(
        'ATENÇÃO: Esta ação irá anonimizar permanentemente os dados do cliente (nome, CPF, e-mail). Esta operação é irreversível. Confirmar?'
      );
      if (!ok) return;
    }

    setError(null);
    startTransition(async () => {
      try {
        await processarLgpd({ solicitacaoId, clienteId, tipo });
        setDone(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro ao processar');
      }
    });
  }

  if (done) {
    return <span style={{ color: '#22c55e', fontSize: '0.8rem' }}>✅ Processado</span>;
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={isPending}
        style={{
          padding: '0.25rem 0.6rem',
          borderRadius: '0.3rem',
          border: `1px solid ${isExclusao ? '#ef4444' : 'var(--color-border)'}`,
          background: 'transparent',
          color: isExclusao ? '#ef4444' : 'var(--color-accent)',
          cursor: 'pointer',
          fontSize: '0.78rem',
          opacity: isPending ? 0.6 : 1,
        }}
      >
        {isPending ? '...' : isExclusao ? 'Excluir dados' : 'Processar'}
      </button>
      {error && <div style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{error}</div>}
    </div>
  );
}
