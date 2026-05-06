'use client';

import Link from 'next/link';
import { formatDate } from '@/lib/utils/formatters';

const STATUS_LABEL: Record<string, string> = {
  rascunho: 'Rascunho',
  em_analise: 'Em Análise',
  aprovada: 'Aprovada',
  transmitida: 'Transmitida',
};

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  rascunho:    { bg: 'rgba(255,255,255,0.05)', text: 'var(--color-text-muted)' },
  em_analise:  { bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b' },
  aprovada:    { bg: 'rgba(34,197,94,0.15)',   text: '#22c55e' },
  transmitida: { bg: 'rgba(99,102,241,0.15)',  text: 'var(--color-accent)' },
};

type Row = {
  id: string;
  status: string;
  exercicio: number;
  createdAt: Date;
  docsCompletos: boolean;
  daaPreenchida: boolean;
  cliente: { nomeCompleto: string; email: string } | null | undefined;
};

interface Props {
  rows: Row[];
  page: number;
  hasMore: boolean;
}

export default function DeclaracoesTable({ rows, page, hasMore }: Props) {
  if (rows.length === 0) {
    return (
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '0.5rem',
        padding: '3rem',
        textAlign: 'center',
        color: 'var(--color-text-muted)',
      }}>
        Nenhuma declaração encontrada.
      </div>
    );
  }

  return (
    <div>
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '0.5rem',
        overflow: 'hidden',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              {['Cliente', 'Exercício', 'Status', 'Docs', 'DAA', 'Criada em', ''].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: '0.75rem 1rem',
                    textAlign: 'left',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const sc = STATUS_COLOR[row.status] ?? STATUS_COLOR['rascunho']!;
              return (
                <tr
                  key={row.id}
                  style={{ borderBottom: '1px solid var(--color-border)' }}
                >
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>
                      {row.cliente?.nomeCompleto ?? '—'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      {row.cliente?.email ?? ''}
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem' }}>
                    {row.exercicio}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span style={{
                      background: sc.bg,
                      color: sc.text,
                      padding: '0.2rem 0.6rem',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                    }}>
                      {STATUS_LABEL[row.status] ?? row.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '1.1rem' }}>
                    {row.docsCompletos ? '✅' : '⏳'}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '1.1rem' }}>
                    {row.daaPreenchida ? '✅' : '⏳'}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    {formatDate(row.createdAt)}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <Link
                      href={`/admin/declaracoes/${row.id}`}
                      style={{
                        color: 'var(--color-accent)',
                        textDecoration: 'none',
                        fontSize: '0.8rem',
                        fontWeight: 500,
                      }}
                    >
                      Ver →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', justifyContent: 'flex-end' }}>
        {page > 1 && (
          <a href={`?page=${page - 1}`} style={paginationStyle}>← Anterior</a>
        )}
        {hasMore && (
          <a href={`?page=${page + 1}`} style={paginationStyle}>Próxima →</a>
        )}
      </div>
    </div>
  );
}

const paginationStyle: React.CSSProperties = {
  padding: '0.4rem 0.8rem',
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: '0.375rem',
  color: 'var(--color-text)',
  textDecoration: 'none',
  fontSize: '0.875rem',
};
