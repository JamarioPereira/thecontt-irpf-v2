'use client';

const STATUS_LABEL: Record<string, string> = {
  rascunho: 'Rascunho',
  em_analise: 'Em Análise',
  aprovada: 'Aprovada',
  transmitida: 'Transmitida',
};

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  rascunho:    { bg: 'rgba(255,255,255,0.06)', color: 'var(--color-text-muted)' },
  em_analise:  { bg: 'rgba(245,158,11,0.15)',  color: '#f59e0b' },
  aprovada:    { bg: 'rgba(34,197,94,0.15)',   color: '#22c55e' },
  transmitida: { bg: 'rgba(99,102,241,0.15)',  color: 'var(--color-accent)' },
};

interface Props {
  status: string;
  docsCompletos: boolean;
  daaPreenchida: boolean;
}

export default function StatusBadge({ status, docsCompletos, daaPreenchida }: Props) {
  const style = STATUS_STYLE[status] ?? STATUS_STYLE['rascunho']!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
      <span style={{
        background: style.bg,
        color: style.color,
        padding: '0.3rem 0.8rem',
        borderRadius: '9999px',
        fontSize: '0.8rem',
        fontWeight: 600,
      }}>
        {STATUS_LABEL[status] ?? status}
      </span>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Chip ok={docsCompletos} label="Docs" />
        <Chip ok={daaPreenchida} label="DAA" />
      </div>
    </div>
  );
}

function Chip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span style={{
      fontSize: '0.7rem',
      padding: '0.15rem 0.5rem',
      borderRadius: '9999px',
      background: ok ? 'rgba(34,197,94,0.12)' : 'rgba(255,255,255,0.05)',
      color: ok ? '#22c55e' : 'var(--color-text-muted)',
    }}>
      {ok ? '✅' : '⏳'} {label}
    </span>
  );
}
