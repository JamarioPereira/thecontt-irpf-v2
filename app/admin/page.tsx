import { countDeclaracoesByStatus } from '@/lib/db/queries/declaracoes';
import { listClientes } from '@/lib/db/queries/clientes';

const STATUS_LABELS: Record<string, string> = {
  rascunho: 'Rascunho',
  em_analise: 'Em Análise',
  aprovada: 'Aprovada',
  transmitida: 'Transmitida',
};

const STATUS_COLORS: Record<string, string> = {
  rascunho: 'var(--color-text-muted)',
  em_analise: '#f59e0b',
  aprovada: '#22c55e',
  transmitida: 'var(--color-accent)',
};

export default async function AdminDashboard() {
  const [counts, clientesPage] = await Promise.all([
    countDeclaracoesByStatus(),
    listClientes({ offset: 0, limit: 1 }),
  ]);

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const statuses = ['rascunho', 'em_analise', 'aprovada', 'transmitida'];

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>
        Dashboard
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
        IRPF 2026 — AC 2025
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <KpiCard label="Total de Declarações" value={total} color="var(--color-accent)" />
        {statuses.map((s) => (
          <KpiCard
            key={s}
            label={STATUS_LABELS[s] ?? s}
            value={counts[s] ?? 0}
            color={STATUS_COLORS[s] ?? 'var(--color-text-muted)'}
          />
        ))}
      </div>

      <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '0.5rem', padding: '1.25rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem' }}>Ações Rápidas</h2>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <QuickLink href="/admin/declaracoes" label="Ver Declarações" />
          <QuickLink href="/admin/clientes" label="Ver Clientes" />
          <QuickLink href="/admin/lgpd" label="LGPD Inbox" />
          <QuickLink href="/admin/audit" label="Auditoria" />
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: '0.5rem',
      padding: '1rem',
    }}>
      <div style={{ fontSize: '2rem', fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>{label}</div>
    </div>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      style={{
        background: 'var(--color-bg)',
        border: '1px solid var(--color-border)',
        borderRadius: '0.375rem',
        padding: '0.5rem 1rem',
        color: 'var(--color-text)',
        textDecoration: 'none',
        fontSize: '0.875rem',
      }}
    >
      {label}
    </a>
  );
}
