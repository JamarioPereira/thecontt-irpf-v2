import { db } from '@/lib/db/client';
import { declaracoes, clientes } from '@/db/schema';
import { eq, desc, and, ilike, sql } from 'drizzle-orm';

export async function getDeclaracaoCompleta(id: string) {
  return db.query.declaracoes.findFirst({
    where: eq(declaracoes.id, id),
    with: {
      cliente: true,
      rendimentos: true,
      deducoes: true,
      dependentes: true,
      bens: true,
      documentos: true,
      analise: { with: { regras: true } },
    },
  });
}

export async function listDeclaracoes(opts: {
  status?: string;
  q?: string;
  offset: number;
  limit: number;
}) {
  if (opts.q) {
    // Name search requires joining through clientes
    const rows = await db
      .select({
        id: declaracoes.id,
        status: declaracoes.status,
        exercicio: declaracoes.exercicio,
        createdAt: declaracoes.createdAt,
        docsCompletos: declaracoes.docsCompletos,
        daaPreenchida: declaracoes.daaPreenchida,
        cliente: {
          nomeCompleto: clientes.nomeCompleto,
          email: clientes.email,
        },
      })
      .from(declaracoes)
      .innerJoin(clientes, eq(declaracoes.clienteId, clientes.id))
      .where(
        and(
          opts.status ? eq(declaracoes.status, opts.status) : undefined,
          ilike(clientes.nomeCompleto, `%${opts.q}%`),
        ),
      )
      .orderBy(desc(declaracoes.createdAt))
      .offset(opts.offset)
      .limit(opts.limit);
    return rows;
  }

  return db.query.declaracoes.findMany({
    where: opts.status ? eq(declaracoes.status, opts.status) : undefined,
    orderBy: [desc(declaracoes.createdAt)],
    offset: opts.offset,
    limit: opts.limit,
    with: { cliente: true },
  });
}

export async function getDeclaracaoById(id: string) {
  return db.query.declaracoes.findFirst({
    where: eq(declaracoes.id, id),
    with: { cliente: true },
  });
}

export async function countDeclaracoesByStatus() {
  const all = await db.query.declaracoes.findMany({
    columns: { status: true },
  });
  return all.reduce<Record<string, number>>((acc, d) => {
    acc[d.status] = (acc[d.status] ?? 0) + 1;
    return acc;
  }, {});
}
