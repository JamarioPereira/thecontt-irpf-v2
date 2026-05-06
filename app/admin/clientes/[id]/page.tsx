import { notFound } from 'next/navigation';
import { getClienteById } from '@/lib/db/queries/clientes';
import { formatDate, formatDateTime } from '@/lib/utils/formatters';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

const STATUS_LABEL: Record<string, string> = {
  rascunho: 'Rascunho',
  em_analise: 'Em Análise',
  aprovada: 'Aprovada',
  transmitida: 'Transmitida',
};

const STATUS_COLOR: Record<string, string> = {
  rascunho: 'var(--color-text-muted)',
  em_analise: '#f59e0b',
  aprovada: '#22c55e',
  transmitida: 'var(--color-accent)',
};

export default async function ClienteDetailPage({ params }: PageProps) {
  const { id } = await params;
  const cliente = await getClienteById(id);
  if (!cliente) notFound();

  const isAnonimizado = !!cliente.anonimizadoAt;

  return (
    <div style={{ maxWidth: '700px' }}>
      <a href="/admin/clientes" style={{ color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: '0.8rem' }}>
        ← Clientes
      </a>

      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: '0.25rem 0 0.1rem' }}>
        {cliente.nomeCompleto}
        {isAnonimizado && (
          <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#f59e0b', fontWeight: 400 }}>
            ANONIMIZADO
          </span>
        )}
      </h1>
      <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
        {cliente.email}
      </div>

      <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '0.5rem', padding: '1.25rem', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem' }}>Dados Cadastrais</h2>
        <Row label="Email" value={cliente.email} />
        <Row label="Telefone" value={cliente.telefone ?? '—'} />
        <Row label="Cadastrado em" value={formatDate(cliente.createdAt)} />
        <Row label="LGPD consentido em" value={formatDateTime(cliente.consentimentoLgpdAt)} />
        <Row label="Versão do termo" value={cliente.consentimentoLgpdVersao} />
        {isAnonimizado && (
          <Row label="Anonimizado em" value={formatDate(cliente.anonimizadoAt!)} />
        )}
      </div>

      <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '0.5rem', padding: '1.25rem' }}>
        <h2 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem' }}>
          Declarações ({(cliente.declaracoes ?? []).length})
        </h2>
        {(cliente.declaracoes ?? []).length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Nenhuma declaração.</p>
        ) : (
          (cliente.declaracoes ?? []).map((d) => (
            <div key={d.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.5rem 0',
              borderBottom: '1px solid var(--color-border)',
            }}>
              <div>
                <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>Exercício {d.exercicio}</span>
                <span style={{
                  marginLeft: '0.5rem',
                  fontSize: '0.75rem',
                  color: STATUS_COLOR[d.status] ?? 'var(--color-text-muted)',
                }}>
                  {STATUS_LABEL[d.status] ?? d.status}
                </span>
              </div>
              <Link
                href={`/admin/declaracoes/${d.id}`}
                style={{ color: 'var(--color-accent)', textDecoration: 'none', fontSize: '0.8rem' }}
              >
                Ver →
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', borderBottom: '1px solid var(--color-border)' }}>
      <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{label}</span>
      <span style={{ fontSize: '0.82rem' }}>{value}</span>
    </div>
  );
}
