import { db } from '@/lib/db/client';
import { clientes } from '@/db/schema';
import { eq, desc, isNull } from 'drizzle-orm';

export async function getClienteByHash(cpfHash: string) {
  return db.query.clientes.findFirst({
    where: eq(clientes.cpfHash, cpfHash),
  });
}

export async function getClienteById(id: string) {
  return db.query.clientes.findFirst({
    where: eq(clientes.id, id),
    with: { declaracoes: true },
  });
}

export async function listClientes(opts: { offset: number; limit: number }) {
  return db.query.clientes.findMany({
    where: isNull(clientes.anonimizadoAt),
    orderBy: [desc(clientes.createdAt)],
    offset: opts.offset,
    limit: opts.limit,
  });
}
