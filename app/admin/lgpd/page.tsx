import { db } from '@/lib/db/client';
import { lgpdSolicitacoes, clientes } from '@/db/schema';
import { eq, desc, isNull } from 'drizzle-orm';
import { formatDateTime } from '@/lib/utils/formatters';
import ProcessarLgpdButton from './_components/ProcessarLgpdButton';

async function listSolicitacoes() {
  return db.query.lgpdSolicitacoes.findMany({
    orderBy: [desc(lgpdSolicitacoes.abertaEm)],
    with: { cliente: true },
    limit: 50,
  });
}

const TIPO_LABEL: Record<string, string> = {
  exclusao: 'Exclusão (LGPD Art. 18 IV)',
  retificacao: 'Retificação (LGPD Art. 18 III)',
  portabilidade: 'Portabilidade (LGPD Art. 18 V)',
  restricao: 'Restrição de Tratamento',
};

const STATUS_COLOR: Record<string, string> = {
  aberta: '#f59e0b',
  concluida: '#22c55e',
};

export default async function LgpdPage() {
  const solicitacoes = await listSolicitacoes();
  const abertas = solicitacoes.filter((s) => s.status === 'aberta');

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>LGPD Inbox</h1>
        {abertas.length > 0 && (
          <span style={{
            background: 'rgba(245,158,11,0.15)',
            color: '#f59e0b',
            padding: '0.2rem 0.6rem',
            borderRadius: '9999px',
            fontSize: '0.8rem',
            fontWeight: 600,
          }}>
            {abertas.length} aberta{abertas.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '0.5rem', overflow: 'hidden' }}>
        {solicitacoes.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Nenhuma solicitação LGPD recebida.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Cliente', 'Tipo', 'Status', 'Solicitada em', 'Ação'].map((h) => (
                  <th key={h} style={{
                    padding: '0.75rem 1rem',
                    textAlign: 'left',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {solicitacoes.map((s) => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>
                      {s.cliente?.nomeCompleto ?? '—'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      {s.cliente?.email}
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>
                    {TIPO_LABEL[s.tipo] ?? s.tipo}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span style={{
                      color: STATUS_COLOR[s.status] ?? 'var(--color-text-muted)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}>
                      {s.status === 'aberta' ? '⏳ Aberta' : '✅ Concluída'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    {formatDateTime(s.abertaEm)}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    {s.status === 'aberta' && s.clienteId ? (
                      <ProcessarLgpdButton
                        solicitacaoId={s.id}
                        clienteId={s.clienteId}
                        tipo={s.tipo as 'exclusao' | 'retificacao' | 'portabilidade' | 'restricao'}
                      />
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {s.concluidaEm ? formatDateTime(s.concluidaEm) : '—'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
