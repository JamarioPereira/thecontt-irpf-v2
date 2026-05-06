import { notFound } from 'next/navigation';
import { getDeclaracaoCompleta } from '@/lib/db/queries/declaracoes';
import StatusBadge from './_components/StatusBadge';
import ChangeStatusButton from './_components/ChangeStatusButton';
import ChecklistDocs from './_components/ChecklistDocs';
import RespostasFormulario from './_components/RespostasFormulario';
import DocumentosList from './_components/DocumentosList';
import PainelAnalise from './_components/PainelAnalise';
import { formatDate, formatDateTime } from '@/lib/utils/formatters';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function DeclaracaoDetailPage({ params }: PageProps) {
  const { id } = await params;
  const decl = await getDeclaracaoCompleta(id);
  if (!decl) notFound();

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <a href="/admin/declaracoes" style={{ color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: '0.8rem' }}>
            ← Declarações
          </a>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginTop: '0.25rem' }}>
            {decl.cliente?.nomeCompleto ?? 'Cliente'}
          </h1>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
            {decl.cliente?.email} · Exercício {decl.exercicio} · Criada em {formatDate(decl.createdAt)}
          </div>
        </div>
        <StatusBadge
          status={decl.status}
          docsCompletos={decl.docsCompletos}
          daaPreenchida={decl.daaPreenchida}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
        <ChangeStatusButton declaracaoId={decl.id} currentStatus={decl.status} />
        <PainelAnalise declaracaoId={decl.id} analise={decl.analise ?? null} />
      </div>

      <Section title="Checklist de Documentos">
        <ChecklistDocs
          declaracaoId={decl.id}
          documentos={decl.documentos ?? []}
          respostas={decl.respostasFormulario as Record<string, string>}
          docsCompletos={decl.docsCompletos}
          daaPreenchida={decl.daaPreenchida}
        />
      </Section>

      <Section title="Respostas do Formulário">
        <RespostasFormulario respostas={decl.respostasFormulario as Record<string, string>} />
      </Section>

      <Section title="Documentos Enviados">
        <DocumentosList documentos={decl.documentos ?? []} />
      </Section>

      {decl.analise && (
        <Section title="Última Análise de Risco">
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
            Executada em {formatDateTime(decl.analise.executadoEm)} · {decl.analise.tempoExecucaoMs}ms
          </div>
          {(decl.analise.regras ?? []).map((r) => (
            <RegraCard key={r.id} regra={r} />
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: '0.5rem',
      padding: '1.25rem',
      marginBottom: '1rem',
    }}>
      <h2 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.85rem' }}>{title}</h2>
      {children}
    </div>
  );
}

function RegraCard({ regra }: { regra: { regraCodigo: string; severidade: string; mensagem: string; referenciaKb: string | null } }) {
  const COLOR: Record<string, string> = {
    verde: '#22c55e',
    amarelo: '#f59e0b',
    vermelho: '#ef4444',
    info: 'var(--color-accent)',
  };
  const color = COLOR[regra.severidade] ?? 'var(--color-text-muted)';

  return (
    <div style={{
      borderLeft: `3px solid ${color}`,
      paddingLeft: '0.75rem',
      marginBottom: '0.75rem',
    }}>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.2rem' }}>
        <span style={{ fontSize: '0.7rem', fontWeight: 700, color, textTransform: 'uppercase' }}>
          {regra.severidade}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{regra.regraCodigo}</span>
      </div>
      <div style={{ fontSize: '0.875rem' }}>{regra.mensagem}</div>
      {regra.referenciaKb && (
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
          KB: {regra.referenciaKb}
        </div>
      )}
    </div>
  );
}
