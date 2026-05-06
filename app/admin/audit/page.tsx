import { db } from '@/lib/db/client';
import { auditLogs } from '@/db/schema';
import { desc } from 'drizzle-orm';
import { formatDateTime } from '@/lib/utils/formatters';

async function listAuditLogs(offset: number, limit: number) {
  return db.query.auditLogs.findMany({
    orderBy: [desc(auditLogs.createdAt)],
    offset,
    limit,
  });
}

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

const ACTION_COLOR: Record<string, string> = {
  'declaracao.status_changed': '#f59e0b',
  'declaracao.analisada': 'var(--color-accent)',
  'lgpd.exclusao_processado': '#ef4444',
  'formulario.enviado': '#22c55e',
};

export default async function AuditPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? '1', 10));
  const limit = 30;
  const offset = (page - 1) * limit;

  const logs = await listAuditLogs(offset, limit);

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Log de Auditoria</h1>

      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '0.5rem',
        overflow: 'hidden',
      }}>
        {logs.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Nenhum registro de auditoria.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Evento', 'Recurso', 'Ator', 'Data'].map((h) => (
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
              {logs.map((log) => {
                const color = ACTION_COLOR[log.action] ?? 'var(--color-text-muted)';
                return (
                  <tr key={log.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.65rem 1rem' }}>
                      <span style={{
                        fontSize: '0.8rem',
                        fontFamily: 'monospace',
                        color,
                      }}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '0.65rem 1rem' }}>
                      <div style={{ fontSize: '0.8rem' }}>{log.resourceType}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
                        {log.resourceId.slice(0, 8)}…
                      </div>
                    </td>
                    <td style={{ padding: '0.65rem 1rem' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        padding: '0.1rem 0.4rem',
                        borderRadius: '9999px',
                        background: log.actorRole === 'authenticated' ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.05)',
                        color: log.actorRole === 'authenticated' ? 'var(--color-accent)' : 'var(--color-text-muted)',
                      }}>
                        {log.actorRole}
                      </span>
                    </td>
                    <td style={{ padding: '0.65rem 1rem', fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      {formatDateTime(log.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', justifyContent: 'flex-end' }}>
        {page > 1 && (
          <a href={`?page=${page - 1}`} style={paginationStyle}>← Anterior</a>
        )}
        {logs.length === limit && (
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
