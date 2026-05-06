import { listClientes } from '@/lib/db/queries/clientes';
import { formatDate } from '@/lib/utils/formatters';
import Link from 'next/link';

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function ClientesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? '1', 10));
  const limit = 25;
  const offset = (page - 1) * limit;

  const clientes = await listClientes({ offset, limit });

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Clientes</h1>

      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '0.5rem',
        overflow: 'hidden',
      }}>
        {clientes.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Nenhum cliente cadastrado.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Nome', 'Email', 'Cadastrado em', ''].map((h) => (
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
              {clientes.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 500, fontSize: '0.875rem' }}>
                    {c.nomeCompleto}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                    {c.email}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    {formatDate(c.createdAt)}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <Link
                      href={`/admin/clientes/${c.id}`}
                      style={{ color: 'var(--color-accent)', textDecoration: 'none', fontSize: '0.8rem' }}
                    >
                      Ver →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', justifyContent: 'flex-end' }}>
        {page > 1 && (
          <a href={`?page=${page - 1}`} style={paginationStyle}>← Anterior</a>
        )}
        {clientes.length === limit && (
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
