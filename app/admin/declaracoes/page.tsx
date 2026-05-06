import { listDeclaracoes, countDeclaracoesByStatus } from '@/lib/db/queries/declaracoes';
import DeclaracoesTable from './_components/DeclaracoesTable';
import FiltrosDeclaracao from './_components/FiltrosDeclaracao';
import BuscaDeclaracao from './_components/BuscaDeclaracao';

interface PageProps {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}

export default async function DeclaracoesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? '1', 10));
  const limit = 20;
  const offset = (page - 1) * limit;

  const [rows, counts] = await Promise.all([
    listDeclaracoes({ status: sp.status, q: sp.q, offset, limit }),
    countDeclaracoesByStatus(),
  ]);

  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Declarações</h1>
        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
          {total} no total
        </span>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <BuscaDeclaracao />
        <FiltrosDeclaracao counts={counts} activeStatus={sp.status} />
      </div>

      <DeclaracoesTable rows={rows} page={page} hasMore={rows.length === limit} />
    </div>
  );
}
